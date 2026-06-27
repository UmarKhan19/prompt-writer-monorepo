"use client";

import type { Ref } from "react";
import type { PromptVersion } from "../lib/thread-storage";
import {
  approximateTokenCount,
  normalizePromptContent,
} from "../lib/prompt-utils";
import { CopyButton } from "./copy-button";
import { MarkdownOutput } from "./markdown-output";
import { VersionHistory } from "./version-history";
import { WorkspaceMobileActions } from "./workspace-mobile-actions";

type ResultPanelProps = {
  displayedPrompt: string;
  onRegenerate?: () => void;
  versions: PromptVersion[];
  selectedVersion: number | null;
  onSelectVersion: (version: number | null) => void;
  isStreaming: boolean;
  isViewingPastVersion: boolean;
  copyHighlighted?: boolean;
  variant?: "studio";
  embedded?: boolean;
  onStop?: () => void;
  ref?: Ref<HTMLElement>;
};

const secondaryButtonClass =
  "inline-flex min-h-11 items-center justify-center rounded border border-border bg-panel px-4 py-2.5 font-workspace-sans text-sm font-medium text-ink transition-colors hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50";

function StatusPulse() {
  return (
    <span
      aria-hidden="true"
      className="reasoning-pulse h-1.5 w-1.5 shrink-0 rounded-full bg-ink"
    />
  );
}

export function ResultPanel({
  displayedPrompt,
  onRegenerate,
  versions,
  selectedVersion,
  onSelectVersion,
  isStreaming,
  isViewingPastVersion,
  copyHighlighted = false,
  onStop,
  ref,
}: ResultPanelProps) {
  const outputText = displayedPrompt;
  const normalizedOutput = outputText.trim()
    ? normalizePromptContent(outputText)
    : "";
  const hasOutput = normalizedOutput.length > 0;
  const showContent = hasOutput || isStreaming;
  const tokenEstimate = hasOutput ? approximateTokenCount(normalizedOutput) : 0;
  const showAnalyzingPlaceholder = isStreaming && !hasOutput;
  const showLatestActions = hasOutput && !isViewingPastVersion;
  const showMobileActions = isStreaming || hasOutput;

  return (
    <section
      ref={ref}
      aria-labelledby="result-panel-title"
      className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-panel"
    >
      <div className="flex shrink-0 flex-col gap-2 border-b border-border px-4 py-2.5 sm:gap-3 sm:px-5 sm:py-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between lg:gap-3">
          <div className="min-w-0">
            <h2 id="result-panel-title" className="workspace-panel-title">
              Generated prompt
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              {isViewingPastVersion
                ? "Earlier version — refine it or switch to latest to copy"
                : isStreaming
                  ? "Building your prompt…"
                  : hasOutput
                    ? "Copy and paste into any AI tool"
                    : "Your structured prompt will appear here"}
            </p>
            {showLatestActions && (
              <p className="mt-1 hidden text-xs tabular-nums text-muted sm:block">
                ~{tokenEstimate.toLocaleString()} tokens ·{" "}
                {normalizedOutput.length.toLocaleString()} characters
              </p>
            )}
          </div>

          {isStreaming && onStop && (
            <div className="hidden shrink-0 sm:flex">
              <button
                type="button"
                onClick={onStop}
                className={secondaryButtonClass}
              >
                Stop
              </button>
            </div>
          )}

          {hasOutput && !isStreaming && (
            <div className="hidden shrink-0 flex-row items-center gap-2 lg:flex">
              {onRegenerate && (
                <button
                  type="button"
                  onClick={onRegenerate}
                  className={secondaryButtonClass}
                >
                  Regenerate
                </button>
              )}
              {showLatestActions && (
                <CopyButton
                  text={normalizedOutput}
                  disabled={isStreaming}
                  variant="primary"
                  highlighted={copyHighlighted}
                />
              )}
            </div>
          )}
        </div>

        {versions.length > 1 && (
          <VersionHistory
            versions={versions}
            selectedVersion={selectedVersion}
            onSelectVersion={onSelectVersion}
          />
        )}
      </div>

      <div
        className="workspace-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-gutter:stable]"
        aria-live="polite"
        aria-busy={isStreaming}
      >
        {!showContent ? (
          <div className="flex h-full min-h-[10rem] flex-col items-center justify-center px-6 py-10 text-center">
            <StatusPulse />
            <p className="mt-3 text-sm text-muted">
              <span className="streaming-shimmer">Preparing your prompt…</span>
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3 p-4 sm:gap-4 sm:p-5">
            {showAnalyzingPlaceholder && (
              <div
                className="flex flex-col items-center justify-center gap-3 rounded border border-dashed border-border bg-surface-well px-4 py-10 text-center"
                aria-busy="true"
              >
                <StatusPulse />
                <p className="text-sm text-muted">
                  <span className="streaming-shimmer">
                    Analyzing your brief…
                  </span>
                </p>
              </div>
            )}

            {hasOutput && (
              <div className="min-w-0">
                {isViewingPastVersion && (
                  <p
                    role="status"
                    className="mb-3 rounded border border-border bg-surface-well px-3 py-2.5 text-xs leading-relaxed text-ink"
                  >
                    Read-only snapshot. You can refine it or select the latest
                    version to copy.
                  </p>
                )}
                {isStreaming ? (
                  <div className="prompt-document min-w-0 rounded border border-border bg-panel p-3 sm:p-5">
                    <pre className="font-mono text-[0.8125rem] leading-relaxed whitespace-pre-wrap text-ink sm:text-sm">
                      {outputText}
                    </pre>
                  </div>
                ) : (
                  <MarkdownOutput content={outputText} />
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {showMobileActions && (
        <WorkspaceMobileActions
          showStop={isStreaming && Boolean(onStop)}
          onStop={onStop}
          showRegenerate={hasOutput && !isStreaming}
          onRegenerate={onRegenerate}
          showCopy={showLatestActions}
          copyText={normalizedOutput}
          copyDisabled={isStreaming}
          copyHighlighted={copyHighlighted}
        />
      )}
    </section>
  );
}
