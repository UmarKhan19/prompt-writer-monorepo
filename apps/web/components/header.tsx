import Link from "next/link";

type HeaderProps = {
  onNew: () => void;
  onToggleSessions?: () => void;
  hasContent: boolean;
  sessionsOpen?: boolean;
  sessionTitle?: string;
  phase?: "compose" | "studio";
};

export function Header({
  onNew,
  onToggleSessions,
  hasContent,
  sessionsOpen = false,
  sessionTitle,
  phase = "compose",
}: HeaderProps) {
  return (
    <header className="flex shrink-0 items-center justify-between gap-4 border-b border-border bg-panel px-4 py-3 sm:px-5">
      <div className="flex min-w-0 items-center gap-3">
        <Link
          href="/"
          className="shrink-0 font-workspace-sans text-sm font-semibold text-ink transition-colors hover:text-ink/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          Prompt Writer
        </Link>
        {phase === "studio" && sessionTitle && (
          <>
            <span aria-hidden="true" className="hidden text-muted sm:inline">
              /
            </span>
            <p className="hidden min-w-0 truncate font-workspace-sans text-sm text-muted sm:block">
              {sessionTitle}
            </p>
          </>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {onToggleSessions && (
          <button
            type="button"
            onClick={onToggleSessions}
            className="inline-flex min-h-9 items-center justify-center rounded border border-border bg-panel px-3 py-1.5 font-workspace-sans text-sm font-medium text-ink transition-colors hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:hidden"
            aria-expanded={sessionsOpen}
          >
            History
          </button>
        )}
        <button
          type="button"
          onClick={onNew}
          disabled={!hasContent}
          className="inline-flex min-h-9 items-center justify-center rounded border border-border bg-panel px-3 py-1.5 font-workspace-sans text-sm font-medium text-ink transition-colors hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-40"
        >
          New
        </button>
      </div>
    </header>
  );
}