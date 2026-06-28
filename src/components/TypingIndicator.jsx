import { Sparkles } from "lucide-react";

const TypingIndicator = () => {
  return (
    <div className="flex gap-3 px-4 py-4 bg-paper-raised/60 dark:bg-ink-surface/60 animate-fadeIn">
      <div className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center mt-0.5 bg-accent/15 text-accent">
        <Sparkles size={14} />
      </div>
      <div className="flex-1">
        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-500 mb-1.5">Assistant</p>
        <div className="w-24 h-1.5 rounded-full bg-accent/20 overflow-hidden">
          <div className="w-full h-full bg-accent animate-pulseBar" />
        </div>
      </div>
    </div>
  );
};

export default TypingIndicator;
