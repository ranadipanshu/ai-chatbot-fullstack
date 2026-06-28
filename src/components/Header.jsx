import { PanelLeft, LogOut } from "lucide-react";

const Header = ({ title, onToggleSidebar, username, onLogout }) => {
  return (
    <header
      className="flex items-center gap-3 px-4 py-3 shrink-0
        border-b border-paper-border dark:border-ink-border
        bg-paper dark:bg-ink"
    >
      <button
        onClick={onToggleSidebar}
        aria-label="Toggle sidebar"
        className="p-1.5 rounded-lg text-zinc-500 dark:text-zinc-400
          hover:bg-paper-raised dark:hover:bg-ink-surface transition-colors duration-150"
      >
        <PanelLeft size={18} />
      </button>
      <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 truncate">
        {title || "New chat"}
      </h2>

      <div className="ml-auto flex items-center gap-3">
        {username && (
          <span className="text-sm text-zinc-500 dark:text-zinc-400 hidden sm:inline">
            {username}
          </span>
        )}
        <button
          onClick={onLogout}
          aria-label="Log out"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm
            text-zinc-500 dark:text-zinc-400
            hover:bg-paper-raised dark:hover:bg-ink-surface transition-colors duration-150"
        >
          <LogOut size={16} />
          <span className="hidden sm:inline">Log out</span>
        </button>
      </div>
    </header>
  );
};

export default Header;