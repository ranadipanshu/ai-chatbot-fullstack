from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers

from .models import Conversation, Message


# ---------------------------------------------------------------------------
# Auth serializers
# ---------------------------------------------------------------------------
class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])

    class Meta:
        model = User
        fields = ["username", "email", "password"]

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data["username"],
            email=validated_data.get("email", ""),
            password=validated_data["password"],
        )
        return user


# ---------------------------------------------------------------------------
# Chat serializers
# ---------------------------------------------------------------------------
class MessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Message
        fields = ["id", "role", "text", "created_at"]
        read_only_fields = ["id", "created_at"]


class ConversationListSerializer(serializers.ModelSerializer):
    """Lightweight version for listing — matches the frontend's
    `getAllConversations()` shape, minus the messages array."""

    class Meta:
        model = Conversation
        fields = ["id", "title", "created_at", "updated_at"]


class ConversationDetailSerializer(serializers.ModelSerializer):
    """Full version including nested messages — matches the frontend's
    `{ id, title, createdAt, messages: [{role, text}] }` shape."""

    messages = MessageSerializer(many=True, read_only=True)

    class Meta:
        model = Conversation
        fields = ["id", "title", "created_at", "updated_at", "messages"]


class ChatRequestSerializer(serializers.Serializer):
    """Validates the incoming payload for POST /api/chat/"""

    conversation_id = serializers.UUIDField(required=False, allow_null=True)
    message = serializers.CharField(allow_blank=False)
