"use client";

import type { UIMessage } from "ai";
import { forwardRef } from "react";
import type { PromptVersion } from "../lib/prompt-utils";
import {
  approximateTokenCount,
  getReasoningFromMessage,
  getTextFromMessage,
  normalizePromptContent,
} from "../lib/prompt-utils";
import { CopyButton } from "./copy-button";
import { MarkdownOutput } from "./markdown-output";
import { ReasoningBlock } from "./reasoning-block";
import { VersionHistory } from "./version-history";
import { WorkspaceMobileActions } from "./workspace-mobile-actions";

type ResultPanelProps = {
  displayedMessage: UIMessage | undefined;
  versions: PromptVersion[];
  selectedVersion: number | null;
  onSelectVersion: (version: number | null) => void;
  isStreaming: boolean;
  isViewingPastVersion: boolean;
  onRegenerate: () => void;
  canRegenerate: boolean;
  copyHighlighted?: boolean;
  variant?: "studio";
  embedded?: boolean;
  onStop?: () => void;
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

export const ResultPanel = forwardRef<HTMLElement, ResultPanelProps>(
  function ResultPanel(
    {
      displayedMessage,
      versions,
      selectedVersion,
      onSelectVersion,
      isStreaming,
      isViewingPastVersion,
      onRegenerate,
      canRegenerate,
      copyHighlighted = false,
      onStop,
    },
    ref,
  ) {
    const outputText = displayedMessage
      ? getTextFromMessage(displayedMessage)
      : "";
    const reasoningText = displayedMessage
      ? getReasoningFromMessage(displayedMessage)
      : "";
    const normalizedOutput = outputText.trim()
      ? normalizePromptContent(outputText)
      : "";
    const hasOutput = normalizedOutput.length > 0;
    const hasReasoning = reasoningText.trim().length > 0;
    const showContent = hasOutput || hasReasoning || isStreaming;
    const tokenEstimate = hasOutput ? approximateTokenCount(normalizedOutput) : 0;
    const reasoningVersionLabel =
      isViewingPastVersion && selectedVersion !== null
        ? `from v${selectedVersion}`
        : undefined;
    const showDraftingStatus = isStreaming && !hasOutput && hasReasoning;
    const showAnalyzingPlaceholder = isStreaming && !hasOutput && !hasReasoning;
    const showLatestActions = hasOutput && !isViewingPastVersion;
    const showMobileActions =
      isStreaming || showLatestActions;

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
                  ? "Earlier version — switch to latest to copy or refine"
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
                <button type="button" onClick={onStop} className={secondaryButtonClass}>
                  Stop
                </button>
              </div>
            )}

            {showLatestActions && (
              <div className="hidden shrink-0 flex-row items-center gap-2 lg:flex">
                <CopyButton
                  text={normalizedOutput}
                  disabled={isStreaming}
                  variant="primary"
                  highlighted={copyHighlighted}
                />
                <button
                  type="button"
                  onClick={onRegenerate}
                  disabled={!canRegenerate || isStreaming}
                  title="Re-runs from your original brief"
                  className={secondaryButtonClass}
                >
                  Regenerate
                </button>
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
              {hasReasoning && (
                <ReasoningBlock
                  text={reasoningText}
                  isStreaming={isStreaming}
                  versionLabel={reasoningVersionLabel}
                />
              )}

              {showDraftingStatus && (
                <p className="flex items-center gap-2 px-1 text-xs text-muted">
                  <StatusPulse />
                  Drafting your prompt…
                </p>
              )}

              {showAnalyzingPlaceholder && (
                <div
                  className="flex flex-col items-center justify-center gap-3 rounded border border-dashed border-border bg-surface-well px-4 py-10 text-center"
                  aria-busy="true"
                >
                  <StatusPulse />
                  <p className="text-sm text-muted">
                    <span className="streaming-shimmer">Analyzing your brief…</span>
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
                      Read-only snapshot. Select the latest version to copy or refine.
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
            showCopy={showLatestActions}
            copyText={normalizedOutput}
            copyDisabled={isStreaming}
            copyHighlighted={copyHighlighted}
            showRegenerate={showLatestActions}
            onRegenerate={onRegenerate}
            regenerateDisabled={!canRegenerate || isStreaming}
          />
        )}
      </section>
    );
  },
);