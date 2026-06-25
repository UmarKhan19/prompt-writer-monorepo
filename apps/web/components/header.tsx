type HeaderProps = {
  onNew: () => void;
  hasMessages: boolean;
};

export function Header({ onNew, hasMessages }: HeaderProps) {
  return (
    <header className="flex items-center justify-between border-b border-border bg-panel px-4 py-4 sm:px-6">
      <div>
        <h1 className="text-lg font-semibold tracking-tight text-neutral-900">
          Prompt Writer
        </h1>
        <p className="mt-0.5 text-sm text-muted">
          Vague idea in, structured prompt out
        </p>
      </div>
      <button
        type="button"
        onClick={onNew}
        disabled={!hasMessages}
        className="rounded-lg border border-border bg-panel px-3 py-1.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-40"
      >
        New
      </button>
    </header>
  );
}