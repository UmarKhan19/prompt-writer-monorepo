"use client";

import type { Components } from "react-markdown";
import { useEffect, useId, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getWordCount } from "../lib/prompt-utils";

type ReasoningBlockProps = {
  text: string;
  isStreaming?: boolean;
  versionLabel?: string;
};

const COMPLETE_DISPLAY_MS = 2000;

const reasoningMarkdownComponents: Components = {
  p: ({ children }) => (
    <p className="my-2 leading-relaxed text-ink/80 last:mb-0">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="my-2 list-disc space-y-1 pl-4 text-ink/80">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="my-2 list-decimal space-y-1 pl-4 text-ink/80">{children}</ol>
  ),
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  strong: ({ children }) => (
    <strong className="font-semibold text-ink">{children}</strong>
  ),
  code: ({ children }) => (
    <code className="rounded border border-border bg-surface-container px-1 py-0.5 font-mono text-[0.85em] text-ink">
      {children}
    </code>
  ),
};

function ChevronIcon({ expanded }: { expanded: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="currentColor"
      className={`h-4 w-4 shrink-0 text-muted transition-transform duration-200 ${
        expanded ? "rotate-180" : ""
      }`}
    >
      <path
        fillRule="evenodd"
        d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.94a.75.75 0 111.08 1.04l-4.24 4.5a.75.75 0 01-1.08 0l-4.24-4.5a.75.75 0 01.02-1.06z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="currentColor"
      className="h-3.5 w-3.5 shrink-0 text-ink"
    >
      <path
        fillRule="evenodd"
        d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function ReasoningBlock({
  text,
  isStreaming = false,
  versionLabel,
}: ReasoningBlockProps) {
  const contentId = useId();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [userToggled, setUserToggled] = useState<boolean | null>(null);
  const [completePhase, setCompletePhase] = useState(false);
  const [preventAutoCollapse, setPreventAutoCollapse] = useState(false);
  const [copied, setCopied] = useState(false);

  const wordCount = getWordCount(text);
  const isExpanded = userToggled ?? (isStreaming || completePhase);

  useEffect(() => {
    if (!isStreaming) return;
    setCompletePhase(false);
    setPreventAutoCollapse(false);
  }, [isStreaming]);

  useEffect(() => {
    if (isStreaming || preventAutoCollapse || userToggled !== null) return;

    setCompletePhase(true);
    const timer = window.setTimeout(() => {
      setCompletePhase(false);
    }, COMPLETE_DISPLAY_MS);

    return () => window.clearTimeout(timer);
  }, [isStreaming, preventAutoCollapse, userToggled]);

  useEffect(() => {
    if (!isStreaming || !isExpanded || !scrollRef.current) return;
    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [text, isStreaming, isExpanded]);

  useEffect(() => {
    if (!isStreaming && preventAutoCollapse && userToggled === null) {
      setUserToggled(true);
    }
  }, [isStreaming, preventAutoCollapse, userToggled]);

  if (!text.trim()) return null;

  function handleToggle() {
    setUserToggled((prev) => !(prev ?? (isStreaming || completePhase)));
  }

  function handleContentScroll() {
    if (isStreaming) setPreventAutoCollapse(true);
  }

  async function handleCopy(e: React.MouseEvent) {
    e.stopPropagation();
    if (!text.trim()) return;

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  function getHeaderLabel(): string {
    if (isStreaming) return "How I'm approaching this";
    if (completePhase) return "Planning complete";
    return "Planning (optional)";
  }

  return (
    <div className="overflow-hidden rounded border border-border bg-surface-well">
      <div className="flex items-stretch">
        <button
          type="button"
          onClick={handleToggle}
          aria-expanded={isExpanded}
          aria-controls={contentId}
          className="flex min-w-0 flex-1 items-center gap-2 px-4 py-2.5 text-left transition-colors hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary"
        >
          {isStreaming ? (
            <span
              aria-hidden="true"
              className="reasoning-pulse h-2 w-2 shrink-0 rounded-full bg-ink"
            />
          ) : completePhase ? (
            <CheckIcon />
          ) : (
            <span
              aria-hidden="true"
              className="h-2 w-2 shrink-0 rounded-full bg-border"
            />
          )}

          <span className="min-w-0 flex-1">
            <span
              className={`block font-workspace-sans text-sm font-medium text-ink ${
                isStreaming ? "streaming-shimmer" : ""
              }`}
            >
              {getHeaderLabel()}
              {versionLabel && (
                <span className="ml-1.5 font-normal text-muted">· {versionLabel}</span>
              )}
            </span>
            {!isExpanded && wordCount > 0 && (
              <span className="mt-0.5 block text-xs text-muted">
                {wordCount.toLocaleString()} words · not part of your prompt
              </span>
            )}
          </span>

          <ChevronIcon expanded={isExpanded} />
        </button>

        {isExpanded && !isStreaming && (
          <button
            type="button"
            onClick={handleCopy}
            className="shrink-0 border-l border-border px-3 font-workspace-sans text-xs font-medium text-muted transition-colors hover:bg-surface-container hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary"
            aria-label="Copy planning notes"
          >
            {copied ? "Copied" : "Copy"}
          </button>
        )}
      </div>

      <div
        className={`reasoning-collapse grid transition-[grid-template-rows] duration-300 ease-out ${
          isExpanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <div className="border-t border-border">
            {isExpanded && (
              <p className="border-b border-border px-4 py-1.5 text-xs text-muted">
                Background thinking — not part of your prompt
              </p>
            )}
            <div
              ref={scrollRef}
              id={contentId}
              onScroll={handleContentScroll}
              className="workspace-scroll max-h-48 overflow-y-auto overscroll-contain px-4 py-3 text-sm"
              aria-live={isStreaming ? "polite" : undefined}
              aria-busy={isStreaming}
            >
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={reasoningMarkdownComponents}
              >
                {text}
              </ReactMarkdown>
              {isStreaming && (
                <span
                  aria-hidden="true"
                  className="reasoning-cursor ml-0.5 inline-block h-[1em] w-0.5 translate-y-px bg-ink"
                />
              )}
            </div>
            {isExpanded && wordCount > 0 && (
              <p className="border-t border-border px-4 py-1.5 text-xs text-muted">
                {wordCount.toLocaleString()} words
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}