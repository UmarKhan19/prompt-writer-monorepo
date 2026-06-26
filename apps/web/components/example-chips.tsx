"use client";

import { EXAMPLE_BRIEFS } from "../lib/constants";

type ExampleChipsProps = {
  onSelect: (brief: string) => void;
  className?: string;
};

export function ExampleChips({ onSelect, className }: ExampleChipsProps) {
  return (
    <div className={className}>
      <p className="workspace-label-caps mb-2 text-muted">Try an example</p>
      <div className="flex flex-wrap gap-2">
        {EXAMPLE_BRIEFS.map((brief) => (
          <button
            key={brief}
            type="button"
            onClick={() => onSelect(brief)}
            className="rounded border border-border bg-surface-well px-3 py-1.5 text-left font-workspace-sans text-xs text-ink transition-colors hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {brief}
          </button>
        ))}
      </div>
    </div>
  );
}