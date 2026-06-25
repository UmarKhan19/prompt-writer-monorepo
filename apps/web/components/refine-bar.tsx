"use client";

import { useState } from "react";
import { REFINE_SUGGESTIONS } from "../lib/constants";

type RefineBarProps = {
  onRefine: (text: string) => void;
  disabled: boolean;
  visible: boolean;
};

export function RefineBar({ onRefine, disabled, visible }: RefineBarProps) {
  const [refineInput, setRefineInput] = useState("");

  if (!visible) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = refineInput.trim();
    if (!trimmed || disabled) return;
    onRefine(trimmed);
    setRefineInput("");
  }

  return (
    <div className="shrink-0 border-t border-border bg-panel px-4 py-3 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <p className="mb-2 text-xs font-medium text-muted">Refine this prompt</p>
        <div className="mb-2 flex gap-2 overflow-x-auto pb-1">
          {REFINE_SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              disabled={disabled}
              onClick={() => onRefine(suggestion)}
              className="shrink-0 rounded-full border border-border bg-surface px-3 py-1 text-xs text-neutral-700 transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-50"
            >
              {suggestion}
            </button>
          ))}
        </div>
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={refineInput}
            onChange={(e) => setRefineInput(e.target.value)}
            disabled={disabled}
            placeholder='e.g. "add step-by-step output format"'
            className="min-w-0 flex-1 rounded-lg border border-border bg-panel px-3 py-2 text-sm text-neutral-800 placeholder:text-neutral-400 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={disabled || !refineInput.trim()}
            className="shrink-0 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Refine
          </button>
        </form>
      </div>
    </div>
  );
}