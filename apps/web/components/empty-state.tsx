"use client";

import { EXAMPLE_BRIEFS } from "../lib/constants";

type EmptyStateProps = {
  onSelectExample: (brief: string) => void;
};

export function EmptyState({ onSelectExample }: EmptyStateProps) {
  return (
    <div className="flex h-full min-h-[12rem] flex-col items-center justify-center px-6 py-8 text-center">
      <p className="workspace-label-caps text-muted">No prompt yet</p>
      <h2 className="mt-2 max-w-sm font-display text-xl leading-snug text-balance text-ink">
        Turn a vague idea into a production-ready prompt
      </h2>
      <p className="mt-2 max-w-md text-sm text-pretty text-muted">
        Describe what you want on the left, then generate a structured prompt you
        can paste into any AI tool.
      </p>

      <p className="mt-4 max-w-md text-sm text-muted lg:hidden">
        Use the examples under your brief, then tap Generate prompt.
      </p>

      <div className="mt-6 hidden max-w-lg flex-wrap justify-center gap-2 lg:flex">
        {EXAMPLE_BRIEFS.map((brief) => (
          <button
            key={brief}
            type="button"
            onClick={() => onSelectExample(brief)}
            className="rounded border border-border bg-surface-well px-3 py-1.5 text-left font-workspace-sans text-xs text-ink transition-colors hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {brief}
          </button>
        ))}
      </div>
    </div>
  );
}