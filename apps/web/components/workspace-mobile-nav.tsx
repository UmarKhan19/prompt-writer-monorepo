"use client";

type WorkspaceMobileNavProps = {
  activePanel: "brief" | "prompt";
  onSelectPanel: (panel: "brief" | "prompt") => void;
  showPromptBadge?: boolean;
  statusMessage?: string | null;
};

export function WorkspaceMobileNav({
  activePanel,
  onSelectPanel,
  showPromptBadge = false,
  statusMessage,
}: WorkspaceMobileNavProps) {
  return (
    <div className="shrink-0 bg-panel lg:hidden">
      <nav
        className="flex border-b border-border"
        aria-label="Workspace sections"
      >
        <button
          type="button"
          onClick={() => onSelectPanel("brief")}
          className="workspace-mobile-tab flex-1 px-3 font-workspace-sans text-sm"
          data-active={activePanel === "brief"}
          aria-current={activePanel === "brief" ? "page" : undefined}
        >
          Brief
        </button>
        <button
          type="button"
          onClick={() => onSelectPanel("prompt")}
          className="workspace-mobile-tab relative flex-1 px-3 font-workspace-sans text-sm"
          data-active={activePanel === "prompt"}
          aria-current={activePanel === "prompt" ? "page" : undefined}
        >
          Prompt
          {showPromptBadge && activePanel === "brief" && (
            <span
              aria-hidden="true"
              className="absolute right-3 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-ink"
            />
          )}
        </button>
      </nav>
      {statusMessage && (
        <p className="workspace-mobile-status" role="status" aria-live="polite">
          {statusMessage}
        </p>
      )}
    </div>
  );
}