import { useEffect, useRef, useState } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Message from "./components/Message";
import TypingIndicator from "./components/TypingIndicator";
import ChatInput from "./components/ChatInput";
import EmptyState from "./components/EmptyState";
import Login from "./components/Login";
import { useTheme } from "./utils/useTheme";
import {
  getAllConversations,
  createConversation,
  deleteConversation,
  updateConversation,
  deriveTitle,
} from "./utils/storage";
import { askGemini } from "./utils/gemini";
import { isLoggedIn, logout, getUsername } from "./utils/auth";

function App() {
  const { theme, toggleTheme } = useTheme();

  const [authed, setAuthed] = useState(isLoggedIn());
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const scrollRef = useRef(null);

  // Load conversations from the backend once the user is authenticated.
  useEffect(() => {
    if (!authed) return;
    (async () => {
      const stored = await getAllConversations();
      setConversations(stored);
      if (stored.length > 0) {
        setActiveId(stored[0].id);
      }
    })();
  }, [authed]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [conversations, activeId, isLoading]);

  if (!authed) {
    return <Login onAuthSuccess={() => setAuthed(true)} />;
  }

  const activeConversation = conversations.find((c) => c.id === activeId);

  const handleLogout = () => {
    logout();
    setAuthed(false);
    setConversations([]);
    setActiveId(null);
  };

  const handleNewChat = async () => {
    const newConvo = await createConversation();
    setConversations((prev) => [newConvo, ...prev]);
    setActiveId(newConvo.id);
    setError(null);
  };

  const handleSelectConversation = (id) => {
    setActiveId(id);
    setError(null);
  };

  const handleDeleteConversation = async (id) => {
    const updated = await deleteConversation(id);
    setConversations(updated);
    if (activeId === id) {
      setActiveId(updated.length > 0 ? updated[0].id : null);
    }
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isLoading) return;

    setError(null);
    setInput("");

    // Optimistically show the user's message right away.
    let convo = activeConversation;
    let convoId = convo?.id || null;
    const isFirstMessage = !convo || convo.messages.length === 0;
    const userMessage = { role: "user", text };

    if (convo) {
      const updatedMessages = [...convo.messages, userMessage];
      const newTitle = isFirstMessage ? deriveTitle(text) : convo.title;
      setConversations((prev) =>
        prev.map((c) =>
          c.id === convo.id ? { ...c, messages: updatedMessages, title: newTitle } : c
        )
      );
    } else {
      // No active conversation yet — show a temporary local one until the
      // backend assigns a real id (handled once askGemini responds).
      setConversations((prev) => [
        { id: "__pending__", title: deriveTitle(text), createdAt: Date.now(), messages: [userMessage] },
        ...prev,
      ]);
      setActiveId("__pending__");
    }

    setIsLoading(true);
    try {
      const { conversationId, title, reply } = await askGemini(convoId, text);

      setConversations((prev) => {
        // Replace the pending placeholder (if any) with the real conversation id.
        const withoutPending = prev.filter((c) => c.id !== "__pending__");
        const existing = withoutPending.find((c) => c.id === conversationId);

        if (existing) {
          return withoutPending.map((c) =>
            c.id === conversationId
              ? { ...c, title, messages: [...c.messages, reply] }
              : c
          );
        }

        // Brand new conversation — build it from what we know locally.
        return [
          {
            id: conversationId,
            title,
            createdAt: Date.now(),
            messages: [userMessage, reply],
          },
          ...withoutPending,
        ];
      });
      setActiveId(conversationId);
    } catch (err) {
      console.error(err);
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-paper dark:bg-ink text-zinc-900 dark:text-zinc-100">
      <Sidebar
        conversations={conversations}
        activeId={activeId}
        onSelect={handleSelectConversation}
        onNew={handleNewChat}
        onDelete={handleDeleteConversation}
        theme={theme}
        onToggleTheme={toggleTheme}
        isOpen={sidebarOpen}
      />

      <div className="flex-1 flex flex-col h-full min-w-0">
        <Header
          title={activeConversation?.title}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          username={getUsername()}
          onLogout={handleLogout}
        />

        <div ref={scrollRef} className="flex-1 overflow-y-auto">
          {!activeConversation || activeConversation.messages.length === 0 ? (
            <EmptyState onSuggestionClick={(s) => setInput(s)} />
          ) : (
            <div className="max-w-3xl mx-auto">
              {activeConversation.messages.map((msg, idx) => (
                <Message key={idx} role={msg.role} text={msg.text} />
              ))}
              {isLoading && <TypingIndicator />}
            </div>
          )}
        </div>

        {error && (
          <div className="max-w-3xl mx-auto w-full px-4">
            <div className="text-sm text-red-600 dark:text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-2.5 mb-2">
              {error}
            </div>
          </div>
        )}

        <ChatInput
          value={input}
          onChange={setInput}
          onSend={handleSend}
          disabled={isLoading}
        />
      </div>
    </div>
  );
}

export default App;
