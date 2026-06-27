"use client";

import { CopyButton } from "./copy-button";

type WorkspaceMobileActionsProps = {
  copyText?: string;
  copyDisabled?: boolean;
  copyHighlighted?: boolean;
  onRegenerate?: () => void;
  onStop?: () => void;
  showRegenerate?: boolean;
  showStop?: boolean;
  showCopy?: boolean;
};

export function WorkspaceMobileActions({
  copyText = "",
  copyDisabled = false,
  copyHighlighted = false,
  onRegenerate,
  onStop,
  showRegenerate = false,
  showStop = false,
  showCopy = false,
}: WorkspaceMobileActionsProps) {
  if (!showStop && !showRegenerate && !showCopy) return null;

  return (
    <div className="workspace-mobile-actions lg:hidden">
      <div className="flex gap-2">
        {showStop && onStop && (
          <button
            type="button"
            onClick={onStop}
            className="inline-flex min-h-11 flex-1 items-center justify-center rounded border border-border bg-panel px-4 font-workspace-sans text-sm font-medium text-ink transition-colors hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Stop
          </button>
        )}
        {showRegenerate && onRegenerate && (
          <button
            type="button"
            onClick={onRegenerate}
            className="inline-flex min-h-11 flex-1 items-center justify-center rounded border border-border bg-panel px-4 font-workspace-sans text-sm font-medium text-ink transition-colors hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Regenerate
          </button>
        )}
        {showCopy && (
          <CopyButton
            text={copyText}
            disabled={copyDisabled}
            variant="primary"
            highlighted={copyHighlighted}
            className="min-h-11 w-full flex-[1.2]"
          />
        )}
      </div>
    </div>
  );
}
