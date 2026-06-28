import { MessageSquarePlus, Trash2, Sun, Moon, MessageSquare } from "lucide-react";

const Sidebar = ({
  conversations,
  activeId,
  onSelect,
  onNew,
  onDelete,
  theme,
  onToggleTheme,
  isOpen,
}) => {
  return (
    <aside
      className={`
        ${isOpen ? "w-72" : "w-0"}
        transition-all duration-200 overflow-hidden
        bg-paper-raised dark:bg-ink-surface
        border-r border-paper-border dark:border-ink-border
        flex flex-col h-full shrink-0
      `}
    >
      <div className="w-72 flex flex-col h-full">
        <div className="p-3">
          <button
            onClick={onNew}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl
              bg-accent hover:bg-accent-dim text-white text-sm font-medium
              transition-colors duration-150"
          >
            <MessageSquarePlus size={17} />
            New chat
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-2 pb-2">
          {conversations.length === 0 ? (
            <p className="text-xs text-zinc-500 dark:text-zinc-500 px-3 py-4 text-center">
              No conversations yet. Start one above.
            </p>
          ) : (
            <ul className="space-y-0.5">
              {conversations.map((convo) => (
                <li key={convo.id}>
                  <button
                    onClick={() => onSelect(convo.id)}
                    className={`
                      group w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-left text-sm
                      transition-colors duration-100
                      ${
                        convo.id === activeId
                          ? "bg-paper-border/70 dark:bg-ink-raised text-zinc-900 dark:text-zinc-100"
                          : "text-zinc-600 dark:text-zinc-400 hover:bg-paper-border/40 dark:hover:bg-ink-raised/60"
                      }
                    `}
                  >
                    <MessageSquare size={15} className="shrink-0 opacity-60" />
                    <span className="truncate flex-1">{convo.title}</span>
                    <span
                      role="button"
                      tabIndex={0}
                      aria-label={`Delete conversation: ${convo.title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(convo.id);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.stopPropagation();
                          onDelete(convo.id);
                        }
                      }}
                      className="opacity-0 group-hover:opacity-100 shrink-0 p-1 rounded-md
                        hover:bg-red-500/15 hover:text-red-500 transition-opacity duration-100"
                    >
                      <Trash2 size={14} />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="p-3 border-t border-paper-border dark:border-ink-border">
          <button
            onClick={onToggleTheme}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm
              text-zinc-600 dark:text-zinc-400
              hover:bg-paper-border/50 dark:hover:bg-ink-raised
              transition-colors duration-150"
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
