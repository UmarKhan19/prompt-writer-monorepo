"use client";

import { useState } from "react";

type ReasoningBlockProps = {
  text: string;
};

export function ReasoningBlock({ text }: ReasoningBlockProps) {
  const [expanded, setExpanded] = useState(false);

  if (!text.trim()) return null;

  return (
    <div className="mt-4 rounded-lg border border-border bg-neutral-50">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm font-medium text-muted"
      >
        <span>Thinking</span>
        <span className="text-xs">{expanded ? "Hide" : "Show"}</span>
      </button>
      {expanded && (
        <div className="border-t border-border px-4 py-3 font-mono text-xs leading-relaxed text-neutral-600 whitespace-pre-wrap">
          {text}
        </div>
      )}
    </div>
  );
}