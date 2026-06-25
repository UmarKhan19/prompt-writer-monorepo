import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type MarkdownOutputProps = {
  content: string;
};

export function MarkdownOutput({ content }: MarkdownOutputProps) {
  return (
    <div className="markdown-content text-neutral-800">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  );
}