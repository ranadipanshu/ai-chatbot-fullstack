import { useRef } from "react";
import { ArrowUp } from "lucide-react";

const ChatInput = ({ value, onChange, onSend, disabled }) => {
  const textareaRef = useRef(null);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && !disabled) onSend();
    }
  };

  const handleInput = (e) => {
    onChange(e.target.value);
    const el = textareaRef.current;
    if (el) {
      el.style.height = "auto";
      el.style.height = Math.min(el.scrollHeight, 160) + "px";
    }
  };

  return (
    <div className="p-4 bg-paper dark:bg-ink">
      <div
        className="max-w-3xl mx-auto flex items-end gap-2 rounded-2xl
          bg-paper-surface dark:bg-ink-surface
          border border-paper-border dark:border-ink-border
          px-3 py-2 shadow-sm"
      >
        <textarea
          ref={textareaRef}
          value={value}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          placeholder="Ask me anything…"
          rows={1}
          disabled={disabled}
          className="flex-1 resize-none bg-transparent outline-none
            text-[15px] text-zinc-800 dark:text-zinc-100
            placeholder:text-zinc-400 dark:placeholder:text-zinc-500
            py-2 max-h-40 disabled:opacity-60"
        />
        <button
          onClick={onSend}
          disabled={disabled || !value.trim()}
          aria-label="Send message"
          className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center
            bg-accent hover:bg-accent-dim text-white
            disabled:bg-zinc-300 dark:disabled:bg-zinc-700 disabled:text-zinc-500
            transition-colors duration-150"
        >
          <ArrowUp size={17} />
        </button>
      </div>
      <p className="text-center text-[11px] text-zinc-400 dark:text-zinc-600 mt-2">
        AI responses can be inaccurate. Verify important information.
      </p>
    </div>
  );
};

export default ChatInput;
