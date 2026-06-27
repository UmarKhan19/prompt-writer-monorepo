"use client";

import type { StoredSession } from "../lib/thread-storage";

type SessionsSidebarProps = {
  sessions: StoredSession[];
  activeSessionId: string;
  onSelectSession: (session: StoredSession) => void;
  onDeleteSession: (sessionId: string) => void;
  onClose?: () => void;
  className?: string;
};

export function SessionsSidebar({
  sessions,
  activeSessionId,
  onSelectSession,
  onDeleteSession,
  onClose,
  className,
}: SessionsSidebarProps) {
  return (
    <aside
      className={`flex shrink-0 flex-col border-r border-border bg-panel lg:w-[15.5rem] ${className ?? ""}`}
    >
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <h2 className="workspace-panel-title">History</h2>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded px-2 py-1 font-workspace-sans text-xs text-muted transition-colors hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:hidden"
          >
            Close
          </button>
        )}
      </div>

      <div className="workspace-scroll min-h-0 flex-1 overflow-y-auto p-2">
        {sessions.length === 0 ? (
          <p className="px-2 py-6 text-xs leading-relaxed text-muted">
            Your prompts save here automatically. Pick one to resume where you
            left off.
          </p>
        ) : (
          <ul className="flex flex-col gap-0.5">
            {sessions.map((session) => {
              const isActive = session.sessionId === activeSessionId;

              return (
                <li key={session.sessionId}>
                  <div
                    className={`group flex items-start gap-1 rounded px-2 py-1.5 ${
                      isActive
                        ? "bg-surface-container"
                        : "hover:bg-surface-well"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectSession(session)}
                      className="min-w-0 flex-1 rounded px-1 py-1 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      <p
                        className={`truncate font-workspace-sans text-sm text-ink ${
                          isActive ? "font-semibold" : "font-medium"
                        }`}
                      >
                        {session.title}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {formatRelativeTime(session.updatedAt)}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSession(session.sessionId)}
                      className="shrink-0 rounded px-1.5 py-1 font-workspace-sans text-xs text-muted opacity-0 transition-opacity hover:bg-surface-container hover:text-ink focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary group-hover:opacity-100"
                      aria-label={`Delete ${session.title}`}
                    >
                      ×
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}

function formatRelativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
