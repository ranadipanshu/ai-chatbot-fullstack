import { getToken } from "./auth";

// Base URL of your Django backend. Change this if you deploy the backend
// somewhere other than localhost.
const API_BASE = "http://localhost:8000/api";

/**
 * Sends the latest user message to the Django backend, which calls Gemini
 * server-side (so the API key never reaches the browser) and saves both
 * the user message and the model reply to the database.
 *
 * @param {string} conversationId - UUID of the conversation, or null for a brand new one.
 * @param {string} messageText - The text the user just typed.
 * @returns {Promise<{ conversationId: string, title: string, reply: { role: string, text: string } }>}
 */
export async function askGemini(conversationId, messageText) {
  let response;
  try {
    response = await fetch(`${API_BASE}/chat/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Token ${getToken()}`,
      },
      body: JSON.stringify({
        conversation_id: conversationId || null,
        message: messageText,
      }),
    });
  } catch (networkErr) {
    throw new Error(
      "Couldn't reach the server. Make sure the Django backend is running."
    );
  }

  let data;
  try {
    data = await response.json();
  } catch (parseErr) {
    throw new Error("Received an unreadable response from the server.");
  }

  if (!response.ok) {
    const apiMessage = data?.detail || `Request failed (${response.status})`;
    throw new Error(apiMessage);
  }

  return {
    conversationId: data.conversation_id,
    title: data.title,
    reply: {
      role: data.reply.role,
      text: data.reply.text,
    },
  };
}
