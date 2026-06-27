"use client";

import { useRef } from "react";

type BriefPanelProps = {
  brief: string;
  onBriefChange: (value: string) => void;
  onGenerate: () => void;
  onStop?: () => void;
  isGenerating: boolean;
  statusLabel?: string;
  readOnly?: boolean;
  onSelectExample?: (brief: string) => void;
  variant?: "studio";
};

const textareaClass =
  "min-h-0 flex-1 resize-none rounded border border-border px-4 py-3 font-display text-base leading-relaxed text-ink placeholder:text-muted/80 focus:border-ink focus:outline-none focus:ring-2 focus:ring-ink/10";

export function BriefPanel({
  brief,
  onBriefChange,
  onGenerate,
  onStop,
  isGenerating,
  statusLabel,
  readOnly = false,
}: BriefPanelProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const canGenerate = brief.trim().length > 0 && !isGenerating && !readOnly;

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      if (canGenerate) onGenerate();
    }
  }

  return (
    <section
      aria-labelledby="brief-panel-title"
      className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-surface-well lg:border-r lg:border-border"
    >
      <div className="shrink-0 border-b border-border px-4 py-2.5 sm:px-5 sm:py-3">
        <h2 id="brief-panel-title" className="workspace-panel-title">
          Your brief
        </h2>
        <p className="mt-0.5 text-xs text-muted">
          {readOnly
            ? "Locked while you work on the prompt"
            : "The idea you started from"}
        </p>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden p-4 sm:p-5">
        {readOnly ? (
          <div className="workspace-brief-readonly">{brief}</div>
        ) : (
          <textarea
            ref={textareaRef}
            value={brief}
            onChange={(e) => onBriefChange(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-labelledby="brief-panel-title"
            placeholder="Describe what you want…"
            maxLength={8_000}
            className={`${textareaClass} bg-panel`}
          />
        )}

        {!readOnly && (
          <div className="mt-3 hidden shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between lg:flex">
            <p className="text-xs text-muted">
              {statusLabel ??
                (brief.trim().length > 0
                  ? `${brief.trim().split(/\s+/).length} words`
                  : "Add a brief to regenerate")}
            </p>

            <div className="flex shrink-0 gap-2">
              {isGenerating && onStop && (
                <button
                  type="button"
                  onClick={onStop}
                  className="inline-flex min-h-10 items-center justify-center rounded border border-border bg-panel px-4 py-2 font-workspace-sans text-sm font-medium text-ink transition-colors hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  Stop
                </button>
              )}
              <button
                type="button"
                onClick={onGenerate}
                disabled={!canGenerate}
                className="inline-flex min-h-10 shrink-0 items-center justify-center rounded bg-primary px-4 py-2 font-workspace-sans text-sm font-semibold text-on-primary transition-colors hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isGenerating ? "Generating…" : "Regenerate"}
              </button>
            </div>
          </div>
        )}

        {readOnly && statusLabel && (
          <p className="mt-3 shrink-0 text-xs text-muted lg:hidden">
            {statusLabel}
          </p>
        )}
      </div>
    </section>
  );
}
