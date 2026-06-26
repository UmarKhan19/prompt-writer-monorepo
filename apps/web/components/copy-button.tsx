"use client";

import { useEffect, useState } from "react";

type CopyButtonProps = {
  text: string;
  disabled?: boolean;
  label?: string;
  variant?: "default" | "primary";
  highlighted?: boolean;
  className?: string;
};

export function CopyButton({
  text,
  disabled = false,
  label = "Copy prompt",
  variant = "default",
  highlighted = false,
  className = "",
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!highlighted) return;
    setCopied(true);
  }, [highlighted]);

  async function handleCopy() {
    if (!text.trim() || disabled) return;

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const focusClass =
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

  const baseClass =
    variant === "primary"
      ? `inline-flex min-h-11 items-center justify-center rounded bg-primary px-4 py-2.5 font-workspace-sans text-sm font-semibold text-on-primary transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 ${focusClass}`
      : `inline-flex min-h-11 items-center justify-center rounded border border-border bg-panel px-4 py-2.5 font-workspace-sans text-sm font-medium text-ink transition-colors hover:bg-surface-container disabled:cursor-not-allowed disabled:opacity-50 ${focusClass}`;

  return (
    <>
      <span className="sr-only" aria-live="polite">
        {copied ? "Copied to clipboard" : ""}
      </span>
      <button
        type="button"
        onClick={handleCopy}
        disabled={disabled || !text.trim()}
        className={`${baseClass} ${highlighted && !copied ? "copy-highlight" : ""} ${className}`.trim()}
      >
        {copied ? "Copied" : label}
      </button>
    </>
  );
}