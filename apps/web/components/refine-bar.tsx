"use client";

import { useRef, useState } from "react";
import { REFINE_SUGGESTIONS } from "../lib/constants";

type RefineBarProps = {
  onRefine: (text: string) => void;
  disabled: boolean;
  visible: boolean;
  lastRefine?: string;
  embedded?: boolean;
};

export function RefineBar({
  onRefine,
  disabled,
  visible,
  lastRefine,
}: RefineBarProps) {
  const [refineInput, setRefineInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  if (!visible) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = refineInput.trim();
    if (!trimmed || disabled) return;
    onRefine(trimmed);
    setRefineInput("");
  }

  return (
    <div className="refine-bar-enter workspace-refine-footer shrink-0 border-t border-border bg-surface-well px-4 py-3 sm:px-5">
      <p className="font-workspace-sans text-sm font-medium text-ink">Refine</p>
      {lastRefine && (
        <p className="mt-0.5 truncate text-xs text-muted">
          Last: <span className="font-medium text-ink">{lastRefine}</span>
        </p>
      )}

      <div className="workspace-chips-scroll mt-2">
        {REFINE_SUGGESTIONS.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            disabled={disabled}
            onClick={() => onRefine(suggestion)}
            className="shrink-0 rounded border border-border bg-panel px-3 py-2 font-workspace-sans text-xs text-ink transition-colors hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            {suggestion}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-2 flex gap-2">
        <input
          ref={inputRef}
          type="text"
          value={refineInput}
          onChange={(e) => setRefineInput(e.target.value)}
          disabled={disabled}
          placeholder="What should change?"
          aria-label="Refine instruction"
          className="min-w-0 flex-1 rounded border border-border bg-panel px-3 py-2.5 font-workspace-sans text-base text-ink placeholder:text-muted/80 focus:border-ink focus:outline-none focus:ring-2 focus:ring-ink/10 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={disabled || !refineInput.trim()}
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded bg-primary px-4 font-workspace-sans text-sm font-semibold text-on-primary transition-colors hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
        >
          Refine
        </button>
      </form>
    </div>
  );
}