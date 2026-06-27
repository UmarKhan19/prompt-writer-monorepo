"use client";

import { EXAMPLE_BRIEFS } from "../lib/constants";

type ComposeViewProps = {
  brief: string;
  onBriefChange: (value: string) => void;
  onGenerate: () => void;
  onSelectExample: (brief: string) => void;
  isGenerating: boolean;
};

export function ComposeView({
  brief,
  onBriefChange,
  onGenerate,
  onSelectExample,
  isGenerating,
}: ComposeViewProps) {
  const canGenerate = brief.trim().length > 0 && !isGenerating;
  const wordCount = brief.trim() ? brief.trim().split(/\s+/).length : 0;

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      if (canGenerate) onGenerate();
    }
  }

  return (
    <div className="workspace-compose-shell">
      <div className="workspace-compose-scroll">
        <div className="workspace-compose-inner mx-auto w-full">
          <h1 className="font-display text-[1.5rem] leading-tight text-balance text-ink sm:text-[2rem] lg:text-[2.25rem]">
            What should the AI do?
          </h1>
          <p className="mt-2 max-w-[34rem] text-pretty text-sm leading-relaxed text-muted lg:mt-3 lg:text-base">
            Describe the task in plain language. You&apos;ll get a structured
            prompt ready to paste anywhere.
          </p>

          <div className="mt-6 lg:mt-8">
            <label htmlFor="compose-brief" className="sr-only">
              Your brief
            </label>
            <textarea
              id="compose-brief"
              value={brief}
              onChange={(e) => onBriefChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="e.g. Review pull requests for security issues…"
              maxLength={8_000}
              rows={5}
              className="w-full resize-none rounded border border-border bg-panel px-4 py-3 font-display text-base leading-relaxed text-ink placeholder:text-muted/80 focus:border-ink focus:outline-none focus:ring-2 focus:ring-ink/10 lg:min-h-[11rem] lg:px-4 lg:py-4 lg:text-lg"
            />
          </div>

          <p className="mt-2 hidden text-xs text-muted lg:block">
            {wordCount > 0
              ? `${wordCount} words · ⌘↵ to generate`
              : "Rough notes are fine — the agent handles structure"}
          </p>

          <div className="mt-8 border-t border-border pt-6 lg:mt-10 lg:pt-8">
            <p className="font-workspace-sans text-sm font-medium text-ink">
              Start from an example
            </p>
            <ul className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:mt-4 lg:gap-3">
              {EXAMPLE_BRIEFS.map((example) => (
                <li key={example}>
                  <button
                    type="button"
                    onClick={() => onSelectExample(example)}
                    className="workspace-example-card w-full rounded px-3.5 py-3 text-left lg:px-4 lg:py-3.5"
                  >
                    <span className="block font-workspace-sans text-sm leading-snug text-ink">
                      {example}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="workspace-mobile-actions lg:hidden">
        <p className="mb-2 text-center text-xs text-muted">
          {wordCount > 0
            ? `${wordCount} words`
            : "Add a brief or tap an example"}
        </p>
        <button
          type="button"
          onClick={onGenerate}
          disabled={!canGenerate}
          className="inline-flex min-h-11 w-full items-center justify-center rounded bg-primary px-6 font-workspace-sans text-sm font-semibold text-on-primary transition-colors hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isGenerating ? "Generating…" : "Generate prompt"}
        </button>
      </div>

      <div className="hidden shrink-0 justify-center px-8 pb-8 lg:flex">
        <button
          type="button"
          onClick={onGenerate}
          disabled={!canGenerate}
          className="inline-flex min-h-11 items-center justify-center rounded bg-primary px-8 font-workspace-sans text-sm font-semibold text-on-primary transition-colors hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isGenerating ? "Generating…" : "Generate prompt"}
        </button>
      </div>
    </div>
  );
}
