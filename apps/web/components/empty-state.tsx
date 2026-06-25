"use client";

import { EXAMPLE_BRIEFS } from "../lib/constants";

type EmptyStateProps = {
  onSelectExample: (brief: string) => void;
};

export function EmptyState({ onSelectExample }: EmptyStateProps) {
  return (
    <div className="flex h-full min-h-[12rem] flex-col items-center justify-center px-6 py-8 text-center">
      <p className="text-sm font-medium uppercase tracking-wide text-muted">
        No prompt yet
      </p>
      <h2 className="mt-2 max-w-sm text-lg font-semibold tracking-tight text-neutral-900">
        Turn a vague idea into a production-ready prompt
      </h2>
      <p className="mt-2 max-w-md text-sm text-muted">
        Describe what you want on the left, then generate a structured prompt you
        can paste into any AI tool.
      </p>
      <div className="mt-6 flex max-w-lg flex-wrap justify-center gap-2">
        {EXAMPLE_BRIEFS.map((brief) => (
          <button
            key={brief}
            type="button"
            onClick={() => onSelectExample(brief)}
            className="rounded-full border border-border bg-panel px-3 py-1.5 text-left text-xs text-neutral-700 transition-colors hover:border-accent hover:text-accent"
          >
            {brief}
          </button>
        ))}
      </div>
    </div>
  );
}