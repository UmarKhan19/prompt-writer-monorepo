"use client";

import type { PromptVersion } from "../lib/thread-storage";

type VersionHistoryProps = {
  versions: PromptVersion[];
  selectedVersion: number | null;
  onSelectVersion: (version: number | null) => void;
};

export function VersionHistory({
  versions,
  selectedVersion,
  onSelectVersion,
}: VersionHistoryProps) {
  if (versions.length <= 1) return null;

  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-xs font-medium text-muted">Versions</p>
      <div className="workspace-chips-scroll">
        {versions.map((entry, index) => {
          const version = index + 1;
          const parentVersion = entry.parentVersionId
            ? versions.findIndex(
                (candidate) => candidate.id === entry.parentVersionId,
              ) + 1
            : 0;
          const label = entry.parentVersionId
            ? `${entry.refinementInstruction ? "Refined" : "Regenerated"}${parentVersion ? ` from v${parentVersion}` : ""}`
            : "Generated";
          const isSelected =
            selectedVersion === version ||
            (selectedVersion === null && version === versions.length);

          return (
            <button
              key={entry.id}
              type="button"
              onClick={() =>
                onSelectVersion(version === versions.length ? null : version)
              }
              className={`shrink-0 rounded border px-3 py-2 font-workspace-sans text-xs transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                isSelected
                  ? "border-ink bg-surface-container font-semibold text-ink"
                  : "border-border bg-panel text-ink hover:bg-surface-container"
              }`}
              title={label}
            >
              v{version} {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
