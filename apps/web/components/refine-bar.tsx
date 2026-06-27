"use client";

import { useState } from "react";

type RefineBarProps = {
  onRefine: (instruction: string) => void;
  disabled: boolean;
  visible: boolean;
};

export function RefineBar({ onRefine, disabled, visible }: RefineBarProps) {
  const [instruction, setInstruction] = useState("");

  if (!visible) return null;

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = instruction.trim();
    if (!trimmed || disabled) return;
    onRefine(trimmed);
    setInstruction("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="shrink-0 border-t border-border bg-surface-well px-4 py-3 sm:px-5"
    >
      <label
        htmlFor="refinement-instruction"
        className="font-workspace-sans text-sm font-medium text-ink"
      >
        Refine this version
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="refinement-instruction"
          type="text"
          value={instruction}
          onChange={(event) => setInstruction(event.target.value)}
          disabled={disabled}
          placeholder="What should change?"
          className="min-w-0 flex-1 rounded border border-border bg-panel px-3 py-2.5 font-workspace-sans text-base text-ink placeholder:text-muted/80 focus:border-ink focus:outline-none focus:ring-2 focus:ring-ink/10 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={disabled || !instruction.trim()}
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded bg-primary px-4 font-workspace-sans text-sm font-semibold text-on-primary transition-colors hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
        >
          Refine
        </button>
      </div>
    </form>
  );
}
