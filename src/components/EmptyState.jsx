import { Sparkles } from "lucide-react";

const SUGGESTIONS = [
  "Explain quantum computing simply",
  "Write a short story about a robot",
  "Help me plan a weekend trip",
  "What's a good morning routine?",
];

const EmptyState = ({ onSuggestionClick }) => {
  return (
    <div className="h-full flex flex-col items-center justify-center px-6 text-center">
      <div className="w-12 h-12 rounded-2xl bg-accent/15 text-accent flex items-center justify-center mb-4">
        <Sparkles size={22} />
      </div>
      <h1 className="text-xl font-semibold text-zinc-800 dark:text-zinc-100 mb-1.5">
        What's on your mind?
      </h1>
      <p className="text-sm text-zinc-500 dark:text-zinc-500 mb-6 max-w-sm">
        Ask a question, brainstorm an idea, or just say hello.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-md w-full">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => onSuggestionClick(s)}
            className="text-left text-sm px-4 py-3 rounded-xl
              bg-paper-raised dark:bg-ink-surface
              border border-paper-border dark:border-ink-border
              text-zinc-600 dark:text-zinc-400
              hover:border-accent/40 hover:text-zinc-800 dark:hover:text-zinc-200
              transition-colors duration-150"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
};

export default EmptyState;
