import { getToken } from "./auth";

const API_BASE = "http://localhost:8000/api";

function authHeaders() {
  return {
    "Content-Type": "application/json",
    Authorization: `Token ${getToken()}`,
  };
}

/**
 * Converts a backend conversation object (snake_case, no nested messages
 * unless detail endpoint) into the shape the rest of the app expects:
 * { id, title, createdAt, messages: [{ role, text }] }
 */
function normalizeConversation(raw) {
  return {
    id: raw.id,
    title: raw.title,
    createdAt: new Date(raw.created_at).getTime(),
    messages: (raw.messages || []).map((m) => ({
      role: m.role,
      text: m.text,
    })),
  };
}

export async function getAllConversations() {
  try {
    const response = await fetch(`${API_BASE}/conversations/`, {
      headers: authHeaders(),
    });
    if (!response.ok) return [];
    const data = await response.json();
    return data.map(normalizeConversation);
  } catch (err) {
    console.error("Failed to fetch conversations:", err);
    return [];
  }
}

export async function getConversation(id) {
  try {
    const response = await fetch(`${API_BASE}/conversations/${id}/`, {
      headers: authHeaders(),
    });
    if (!response.ok) return null;
    const data = await response.json();
    return normalizeConversation(data);
  } catch (err) {
    console.error("Failed to fetch conversation:", err);
    return null;
  }
}

export async function createConversation() {
  const response = await fetch(`${API_BASE}/conversations/`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ title: "New chat" }),
  });
  const data = await response.json();
  return normalizeConversation(data);
}

export async function deleteConversation(id) {
  await fetch(`${API_BASE}/conversations/${id}/`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  return getAllConversations();
}

export async function updateConversation(id, updates) {
  // Backend currently only supports updating the title; messages are
  // appended automatically by the /api/chat/ endpoint.
  if (updates.title !== undefined) {
    await fetch(`${API_BASE}/conversations/${id}/`, {
      method: "PATCH",
      headers: authHeaders(),
      body: JSON.stringify({ title: updates.title }),
    });
  }
  return getAllConversations();
}

export function deriveTitle(text) {
  const trimmed = text.trim().replace(/\s+/g, " ");
  if (trimmed.length <= 40) return trimmed;
  return trimmed.slice(0, 40) + "…";
}
