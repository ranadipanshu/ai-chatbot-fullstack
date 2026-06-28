const TOKEN_KEY = "ai-chatbot-token";
const USERNAME_KEY = "ai-chatbot-username";

const API_BASE = "http://localhost:8000/api";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getUsername() {
  return localStorage.getItem(USERNAME_KEY);
}

export function isLoggedIn() {
  return !!getToken();
}

function saveSession(token, username) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USERNAME_KEY, username);
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USERNAME_KEY);
}

async function handleAuthResponse(response) {
  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error("Received an unreadable response from the server.");
  }

  if (!response.ok) {
    const firstError =
      data?.detail ||
      Object.values(data || {})
        .flat()
        .find(Boolean);
    throw new Error(firstError || "Something went wrong. Please try again.");
  }

  return data;
}

export async function register(username, password, email = "") {
  const response = await fetch(`${API_BASE}/auth/register/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password, email }),
  });
  const data = await handleAuthResponse(response);
  saveSession(data.token, data.username);
  return data;
}

export async function login(username, password) {
  const response = await fetch(`${API_BASE}/auth/login/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  const data = await handleAuthResponse(response);
  saveSession(data.token, data.username);
  return data;
}