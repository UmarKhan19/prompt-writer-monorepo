import type { UIMessage } from "ai";

export function getTextFromMessage(message: UIMessage): string {
  return message.parts
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("\n\n");
}

export function approximateTokenCount(text: string): number {
  return Math.ceil(text.trim().length / 4);
}

function unwrapOuterCodeFence(text: string): string {
  const match = text.match(/^```([^\n]*)\n([\s\S]*)\n```$/);
  if (!match?.[1] || !match[2]) return text;

  const info = match[1].trim().toLowerCase();
  if (info === "" || info === "markdown" || info === "md" || info === "text") {
    return match[2].trim();
  }

  return text;
}

function stripTrailingMetaCommentary(text: string): string {
  const patterns = [
    /\n+This prompt [\s\S]*$/i,
    /\n+You can (?:copy|use) this prompt[\s\S]*$/i,
    /\n+I(?:'ve| have) (?:created|crafted|written|designed)[\s\S]*$/i,
  ];

  let result = text;
  for (const pattern of patterns) {
    result = result.replace(pattern, "");
  }

  return result.trim();
}

export function normalizePromptContent(content: string): string {
  let text = content.trim();
  if (!text) return text;

  text = text.replace(/\r\n/g, "\n");
  text = unwrapOuterCodeFence(text);
  text = stripTrailingMetaCommentary(text);

  return text.trim();
}
