import requests
from django.conf import settings
from django.contrib.auth.models import User
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Conversation, Message
from .serializers import (
    ChatRequestSerializer,
    ConversationDetailSerializer,
    ConversationListSerializer,
    RegisterSerializer,
)


# ===========================================================================
# AUTH — register / login / logout
# ===========================================================================
@api_view(["POST"])
@permission_classes([AllowAny])
def register_view(request):
    serializer = RegisterSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.save()
    token, _ = Token.objects.get_or_create(user=user)
    return Response(
        {"token": token.key, "username": user.username},
        status=status.HTTP_201_CREATED,
    )


@api_view(["POST"])
@permission_classes([AllowAny])
def login_view(request):
    username = request.data.get("username", "")
    password = request.data.get("password", "")

    user = User.objects.filter(username=username).first()
    if user is None or not user.check_password(password):
        return Response(
            {"detail": "Invalid username or password."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    token, _ = Token.objects.get_or_create(user=user)
    return Response({"token": token.key, "username": user.username})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def logout_view(request):
    # Deleting the token forces the user to log in again to get a new one.
    request.user.auth_token.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


# ===========================================================================
# CONVERSATIONS — list / create / retrieve / update / delete
# ===========================================================================
class ConversationListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        conversations = Conversation.objects.filter(user=request.user)
        serializer = ConversationListSerializer(conversations, many=True)
        return Response(serializer.data)

    def post(self, request):
        conversation = Conversation.objects.create(
            user=request.user,
            title=request.data.get("title", "New chat"),
        )
        serializer = ConversationDetailSerializer(conversation)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class ConversationDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_object(self, request, conversation_id):
        return get_object_or_404(Conversation, id=conversation_id, user=request.user)

    def get(self, request, conversation_id):
        conversation = self.get_object(request, conversation_id)
        serializer = ConversationDetailSerializer(conversation)
        return Response(serializer.data)

    def patch(self, request, conversation_id):
        conversation = self.get_object(request, conversation_id)
        title = request.data.get("title")
        if title is not None:
            conversation.title = title
            conversation.save(update_fields=["title", "updated_at"])
        serializer = ConversationDetailSerializer(conversation)
        return Response(serializer.data)

    def delete(self, request, conversation_id):
        conversation = self.get_object(request, conversation_id)
        conversation.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ===========================================================================
# CHAT — sends a message, calls Gemini server-side, saves both sides to DB
# ===========================================================================
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def chat_view(request):
    serializer = ChatRequestSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    conversation_id = serializer.validated_data.get("conversation_id")
    user_text = serializer.validated_data["message"]

    # Get or create the conversation
    if conversation_id:
        conversation = get_object_or_404(
            Conversation, id=conversation_id, user=request.user
        )
    else:
        conversation = Conversation.objects.create(user=request.user)

    # If this is the first message, derive a short title from it
    is_first_message = not conversation.messages.exists()

    # Save the user's message first
    Message.objects.create(conversation=conversation, role="user", text=user_text)

    if is_first_message:
        trimmed = " ".join(user_text.split())
        conversation.title = trimmed[:40] + ("…" if len(trimmed) > 40 else "")
        conversation.save(update_fields=["title", "updated_at"])

    # Build the full message history in Gemini's expected format
    history = conversation.messages.all()
    gemini_payload = {
        "contents": [
            {"role": m.role, "parts": [{"text": m.text}]} for m in history
        ]
    }

    if not settings.GEMINI_API_KEY:
        return Response(
            {"detail": "Server is missing GEMINI_API_KEY. Add it to the backend .env file."},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    headers = {
        "Content-Type": "application/json",
        "X-goog-api-key": settings.GEMINI_API_KEY,
    }

    try:
        gemini_response = requests.post(
            settings.GEMINI_URL, json=gemini_payload, headers=headers, timeout=30
        )
    except requests.RequestException:
        return Response(
            {"detail": "Couldn't reach the AI service. Please try again."},
            status=status.HTTP_502_BAD_GATEWAY,
        )

    try:
        data = gemini_response.json()
    except ValueError:
        return Response(
            {"detail": "Received an unreadable response from the AI service."},
            status=status.HTTP_502_BAD_GATEWAY,
        )

    if not gemini_response.ok:
        api_message = (data.get("error") or {}).get("message") or "Request to AI service failed."
        return Response({"detail": api_message}, status=gemini_response.status_code)

    candidates = data.get("candidates") or []
    reply_text = None
    if candidates:
        parts = (candidates[0].get("content") or {}).get("parts") or []
        if parts:
            reply_text = parts[0].get("text")

    if not reply_text:
        finish_reason = candidates[0].get("finishReason") if candidates else None
        if finish_reason == "SAFETY":
            return Response(
                {"detail": "The response was blocked by safety filters. Try rephrasing."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return Response(
            {"detail": "No response text was returned by the AI service."},
            status=status.HTTP_502_BAD_GATEWAY,
        )

    # Save the model's reply
    model_message = Message.objects.create(
        conversation=conversation, role="model", text=reply_text
    )

    return Response(
        {
            "conversation_id": str(conversation.id),
            "title": conversation.title,
            "reply": {
                "id": model_message.id,
                "role": "model",
                "text": reply_text,
                "created_at": model_message.created_at,
            },
        },
        status=status.HTTP_200_OK,
    )
