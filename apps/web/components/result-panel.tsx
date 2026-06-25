"use client";

import type { UIMessage } from "ai";
import { CopyButton } from "./copy-button";
import { EmptyState } from "./empty-state";
import { MarkdownOutput } from "./markdown-output";
import { ReasoningBlock } from "./reasoning-block";
import {
  getReasoningFromMessage,
  getTextFromMessage,
} from "../lib/prompt-utils";

type ResultPanelProps = {
  lastAssistantMessage: UIMessage | undefined;
  isStreaming: boolean;
  onRegenerate: () => void;
  onSelectExample: (brief: string) => void;
  canRegenerate: boolean;
};

export function ResultPanel({
  lastAssistantMessage,
  isStreaming,
  onRegenerate,
  onSelectExample,
  canRegenerate,
}: ResultPanelProps) {
  const outputText = lastAssistantMessage
    ? getTextFromMessage(lastAssistantMessage)
    : "";
  const reasoningText = lastAssistantMessage
    ? getReasoningFromMessage(lastAssistantMessage)
    : "";
  const hasOutput = outputText.trim().length > 0;
  const hasReasoning = reasoningText.trim().length > 0;
  const showContent = hasOutput || hasReasoning || isStreaming;

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="flex shrink-0 items-center justify-between border-b border-border px-4 py-3 sm:px-5">
        <div>
          <h2 className="text-sm font-semibold text-neutral-900">
            Generated prompt
          </h2>
          <p className="mt-0.5 text-xs text-muted">
            Copy and paste into any AI tool
          </p>
        </div>
        {hasOutput && (
          <div className="flex shrink-0 items-center gap-2">
            <CopyButton text={outputText} disabled={isStreaming} />
            <button
              type="button"
              onClick={onRegenerate}
              disabled={!canRegenerate || isStreaming}
              className="rounded-lg border border-border bg-panel px-3 py-1.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Regenerate
            </button>
          </div>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {!showContent ? (
          <EmptyState onSelectExample={onSelectExample} />
        ) : (
          <div className="flex flex-col gap-4 p-4 sm:p-5">
            {hasReasoning && <ReasoningBlock text={reasoningText} />}

            {isStreaming && !hasOutput && (
              <div className="streaming-shimmer rounded-lg border border-dashed border-border bg-neutral-50 px-4 py-8 text-center text-sm text-muted">
                Writing your prompt…
              </div>
            )}

            {hasOutput && (
              <div className={isStreaming ? "streaming-shimmer" : undefined}>
                <MarkdownOutput content={outputText} />
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}