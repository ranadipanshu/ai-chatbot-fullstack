import ReactMarkdown from "react-markdown";
import { User, Sparkles } from "lucide-react";

const Message = ({ role, text }) => {
  const isUser = role === "user";

  return (
    <div
      className={`flex gap-3 px-4 py-4 animate-fadeIn ${
        isUser ? "" : "bg-paper-raised/60 dark:bg-ink-surface/60"
      }`}
    >
      <div
        className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center mt-0.5
          ${isUser
            ? "bg-zinc-300 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-200"
            : "bg-accent/15 text-accent"
          }`}
      >
        {isUser ? <User size={14} /> : <Sparkles size={14} />}
      </div>

      <div className="flex-1 min-w-0 max-w-3xl">
        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-500 mb-1">
          {isUser ? "You" : "Assistant"}
        </p>
        <div
          className={`
            text-[15px] leading-relaxed text-zinc-800 dark:text-zinc-200
            border-l-2 pl-3
            ${isUser ? "border-zinc-300 dark:border-zinc-700" : "border-accent/50"}
          `}
        >
          <div className="msg-content">
            <ReactMarkdown>{text}</ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Message;
