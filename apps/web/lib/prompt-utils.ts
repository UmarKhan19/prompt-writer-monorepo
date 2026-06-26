import type { UIMessage } from "ai";
import { GENERATE_PREFIX } from "./constants";

export function getTextFromMessage(message: UIMessage): string {
  return message.parts
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("\n\n");
}

export function getReasoningFromMessage(message: UIMessage): string {
  return message.parts
    .filter((part) => part.type === "reasoning")
    .map((part) => part.text)
    .join("\n\n");
}

export function getLastAssistantMessage(
  messages: UIMessage[],
): UIMessage | undefined {
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i]?.role === "assistant") {
      return messages[i];
    }
  }
  return undefined;
}

export function getAssistantVersions(messages: UIMessage[]): UIMessage[] {
  return messages.filter(
    (message) =>
      message.role === "assistant" && getTextFromMessage(message).trim().length > 0,
  );
}

export type PromptVersion = {
  version: number;
  assistant: UIMessage;
  refineLabel?: string;
};

export function getPromptVersions(messages: UIMessage[]): PromptVersion[] {
  const versions: PromptVersion[] = [];
  let pendingRefine: string | undefined;

  for (const message of messages) {
    if (message.role === "user") {
      const text = getTextFromMessage(message).trim();
      if (!text) continue;

      if (text.startsWith(GENERATE_PREFIX)) {
        pendingRefine = undefined;
        continue;
      }

      pendingRefine = text;
      continue;
    }

    if (message.role === "assistant" && getTextFromMessage(message).trim()) {
      versions.push({
        version: versions.length + 1,
        assistant: message,
        refineLabel: pendingRefine,
      });
      pendingRefine = undefined;
    }
  }

  return versions;
}

export function getLastRefineInstruction(messages: UIMessage[]): string | undefined {
  const versions = getPromptVersions(messages);
  const last = versions[versions.length - 1];
  return last?.refineLabel;
}

export function hasAssistantOutput(messages: UIMessage[]): boolean {
  const last = getLastAssistantMessage(messages);
  if (!last) return false;
  return getTextFromMessage(last).trim().length > 0;
}

export function hasGeneratedPrompt(messages: UIMessage[]): boolean {
  return getAssistantVersions(messages).length > 0;
}

export function stripGeneratePrefix(text: string): string {
  return text.startsWith(GENERATE_PREFIX)
    ? text.slice(GENERATE_PREFIX.length)
    : text;
}

export function approximateTokenCount(text: string): number {
  return Math.ceil(text.trim().length / 4);
}

export type GenerationPhase = "starting" | "reasoning" | "drafting" | "ready";

export function getWordCount(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function getGenerationPhase(
  status: "submitted" | "streaming" | "ready" | "error",
  hasReasoning: boolean,
  hasOutput: boolean,
): GenerationPhase {
  if (status === "ready" || status === "error") return "ready";
  if (status === "submitted") return "starting";
  if (hasOutput) return "drafting";
  if (hasReasoning) return "reasoning";
  return "starting";
}

export function getStatusLabel(
  status: "submitted" | "streaming" | "ready" | "error",
  options?: { hasReasoning?: boolean; hasOutput?: boolean },
): string | undefined {
  if (status === "submitted") return "Starting…";
  if (status === "streaming") {
    const phase = getGenerationPhase(
      status,
      options?.hasReasoning ?? false,
      options?.hasOutput ?? false,
    );
    if (phase === "drafting") return "Drafting your prompt…";
    return "Analyzing your brief…";
  }
  return undefined;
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