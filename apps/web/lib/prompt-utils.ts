import type { UIMessage } from "ai";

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

export function hasAssistantOutput(messages: UIMessage[]): boolean {
  const last = getLastAssistantMessage(messages);
  if (!last) return false;
  return getTextFromMessage(last).trim().length > 0;
}