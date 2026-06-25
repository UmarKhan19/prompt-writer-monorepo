"use client";

type BriefPanelProps = {
  brief: string;
  onBriefChange: (value: string) => void;
  onGenerate: () => void;
  isGenerating: boolean;
};

export function BriefPanel({
  brief,
  onBriefChange,
  onGenerate,
  isGenerating,
}: BriefPanelProps) {
  const canGenerate = brief.trim().length > 0 && !isGenerating;

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden border-b border-border lg:border-r lg:border-b-0">
      <div className="shrink-0 border-b border-border px-4 py-3 sm:px-5">
        <h2 className="text-sm font-semibold text-neutral-900">Your brief</h2>
        <p className="mt-0.5 text-xs text-muted">
          Describe what you want — rough notes are fine
        </p>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden p-4 sm:p-5">
        <textarea
          value={brief}
          onChange={(e) => onBriefChange(e.target.value)}
          placeholder="e.g. A coding agent that reviews PRs for security issues and suggests fixes..."
          className="min-h-0 flex-1 resize-none rounded-xl border border-border bg-panel px-4 py-3 text-sm leading-relaxed text-neutral-800 placeholder:text-neutral-400 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
        />

        <div className="mt-3 flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted">
            {brief.trim().length > 0
              ? `${brief.trim().split(/\s+/).length} words`
              : "Pick an example on the right to get started"}
          </p>
          <button
            type="button"
            onClick={onGenerate}
            disabled={!canGenerate}
            className="inline-flex shrink-0 items-center justify-center rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isGenerating ? "Generating…" : "Generate prompt"}
          </button>
        </div>
      </div>
    </section>
  );
}