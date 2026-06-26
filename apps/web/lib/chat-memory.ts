import type { UIMessage } from "ai";
import { GENERATE_PREFIX } from "./constants";
import { getTextFromMessage } from "./prompt-utils";

const RESOURCE_ID_KEY = "prompt-writer-resource-id";

export function getResourceId(): string {
  if (typeof window === "undefined") {
    return "anonymous";
  }

  const existing = localStorage.getItem(RESOURCE_ID_KEY);
  if (existing) return existing;

  const id = crypto.randomUUID();
  localStorage.setItem(RESOURCE_ID_KEY, id);
  return id;
}

export function createThreadId(): string {
  return crypto.randomUUID();
}

type MemoryAwareRequestParams = {
  messages: UIMessage[];
  threadId: string;
  trigger: "submit-message" | "regenerate-message";
  messageId?: string;
};

function findGenerateMessage(messages: UIMessage[]): UIMessage | undefined {
  return messages.find(
    (message) =>
      message.role === "user" &&
      getTextFromMessage(message).startsWith(GENERATE_PREFIX),
  );
}

export function buildMemoryAwareRequestBody({
  messages,
  threadId,
  trigger,
  messageId,
}: MemoryAwareRequestParams) {
  const memory = {
    thread: threadId,
    resource: getResourceId(),
  };

  if (trigger === "regenerate-message") {
    const generateMessage = findGenerateMessage(messages);
    const messageToSend = generateMessage ?? messages[messages.length - 1];

    return {
      messages: messageToSend ? [messageToSend] : [],
      trigger,
      messageId,
      memory,
    };
  }

  const lastMessage = messages[messages.length - 1];

  return {
    messages: lastMessage ? [lastMessage] : [],
    trigger,
    messageId,
    memory,
  };
}