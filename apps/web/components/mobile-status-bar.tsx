"use client";

type MobileStatusBarProps = {
  message: string;
  variant?: "progress" | "success";
};

export function MobileStatusBar({
  message,
  variant = "progress",
}: MobileStatusBarProps) {
  return (
    <div
      className={`shrink-0 border-b px-4 py-2 text-center font-workspace-sans text-xs font-medium lg:hidden ${
        variant === "success"
          ? "border-border bg-surface-container text-ink"
          : "border-border bg-panel text-muted"
      }`}
      role="status"
      aria-live="polite"
    >
      {message}
    </div>
  );
}