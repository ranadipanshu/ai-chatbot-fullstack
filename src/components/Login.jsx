import { useState } from "react";
import { login, register } from "../utils/auth";

export default function Login({ onAuthSuccess }) {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      if (mode === "login") {
        await login(username, password);
      } else {
        await register(username, password);
      }
      onAuthSuccess();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-paper dark:bg-ink">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-paper-surface dark:bg-ink-surface border border-paper-border dark:border-ink-border rounded-2xl p-6 shadow-sm"
      >
        <h1 className="text-xl font-semibold mb-1 text-zinc-900 dark:text-zinc-100">
          {mode === "login" ? "Welcome back" : "Create an account"}
        </h1>
        <p className="text-sm text-zinc-500 mb-5">
          {mode === "login"
            ? "Log in to see your conversations."
            : "Sign up to start chatting."}
        </p>

        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          className="w-full mb-3 px-3 py-2.5 rounded-xl bg-paper-raised dark:bg-ink-raised border border-paper-border dark:border-ink-border text-sm focus-visible:outline-none"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={8}
          className="w-full mb-4 px-3 py-2.5 rounded-xl bg-paper-raised dark:bg-ink-raised border border-paper-border dark:border-ink-border text-sm focus-visible:outline-none"
        />

        {error && (
          <div className="text-sm text-red-600 dark:text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2 mb-3">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-accent hover:bg-accent-dim text-white rounded-xl py-2.5 text-sm font-medium transition-colors disabled:opacity-60"
        >
          {isLoading ? "Please wait…" : mode === "login" ? "Log in" : "Sign up"}
        </button>

        <p className="text-sm text-center text-zinc-500 mt-4">
          {mode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
          <button
            type="button"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError(null);
            }}
            className="text-accent hover:underline font-medium"
          >
            {mode === "login" ? "Sign up" : "Log in"}
          </button>
        </p>
      </form>
    </div>
  );
}