import type { Components } from "react-markdown";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { normalizePromptContent } from "../lib/prompt-utils";

type MarkdownOutputProps = {
  content: string;
};

const markdownComponents: Components = {
  h1: ({ children }) => (
    <h1 className="mt-6 mb-3 border-b border-border pb-2 font-mono text-sm font-medium uppercase tracking-wide text-ink first:mt-0">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="mt-5 mb-2 font-mono text-sm font-medium uppercase tracking-wide text-ink first:mt-0">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-4 mb-2 font-mono text-sm font-medium text-ink">
      {children}
    </h3>
  ),
  p: ({ children }) => (
    <p className="my-3 font-mono text-sm leading-relaxed text-ink/90 last:mb-0">
      {children}
    </p>
  ),
  ul: ({ children }) => (
    <ul className="my-3 list-disc space-y-1.5 pl-5 font-mono text-sm text-ink/90">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="my-3 list-decimal space-y-1.5 pl-5 font-mono text-sm text-ink/90">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  strong: ({ children }) => (
    <strong className="font-semibold text-ink">{children}</strong>
  ),
  hr: () => <hr className="my-6 border-border" />,
  blockquote: ({ children }) => (
    <blockquote className="my-3 rounded border border-border bg-surface-well px-4 py-2 text-ink/80">
      {children}
    </blockquote>
  ),
  pre: ({ children }) => (
    <pre className="my-3 overflow-x-auto rounded border border-border bg-surface-well p-4 font-mono text-[0.8125rem] leading-relaxed whitespace-pre-wrap text-ink">
      {children}
    </pre>
  ),
  code: ({ className, children }) => {
    const isBlock = Boolean(className?.includes("language-"));

    if (isBlock) {
      return <code className={className}>{children}</code>;
    }

    return (
      <code className="rounded border border-border bg-surface-container px-1.5 py-0.5 font-mono text-[0.85em] text-ink">
        {children}
      </code>
    );
  },
};

export function MarkdownOutput({ content }: MarkdownOutputProps) {
  const normalized = normalizePromptContent(content);

  return (
    <div className="prompt-document min-w-0 rounded border border-border bg-panel p-3 sm:p-5">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
        {normalized}
      </ReactMarkdown>
    </div>
  );
}