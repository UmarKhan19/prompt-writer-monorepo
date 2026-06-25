"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useState } from "react";
import { GENERATE_PREFIX } from "../lib/constants";
import {
  getLastAssistantMessage,
  hasAssistantOutput,
} from "../lib/prompt-utils";
import { BriefPanel } from "./brief-panel";
import { ErrorBanner } from "./error-banner";
import { Header } from "./header";
import { RefineBar } from "./refine-bar";
import { ResultPanel } from "./result-panel";

export function PromptWorkspace() {
  const { messages, error, sendMessage, regenerate, setMessages, status } =
    useChat({
      transport: new DefaultChatTransport({
        api: "/api/chat",
      }),
    });

  const [brief, setBrief] = useState("");

  const isGenerating = status === "submitted" || status === "streaming";
  const lastAssistantMessage = getLastAssistantMessage(messages);
  const showRefine = hasAssistantOutput(messages);

  function handleGenerate() {
    const trimmed = brief.trim();
    if (!trimmed || isGenerating) return;

    sendMessage({
      text: `${GENERATE_PREFIX}${trimmed}`,
    });
  }

  function handleRefine(text: string) {
    if (isGenerating) return;
    sendMessage({ text });
  }

  function handleNew() {
    setMessages([]);
    setBrief("");
  }

  function handleSelectExample(example: string) {
    setBrief(example);
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-surface">
      <Header onNew={handleNew} hasMessages={messages.length > 0} />

      {error && (
        <div className="shrink-0 px-4 pt-3 sm:px-6">
          <ErrorBanner message={error.message} />
        </div>
      )}

      <main className="mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col overflow-hidden lg:grid lg:grid-cols-2 lg:grid-rows-1">
        <BriefPanel
          brief={brief}
          onBriefChange={setBrief}
          onGenerate={handleGenerate}
          isGenerating={isGenerating}
        />
        <ResultPanel
          lastAssistantMessage={lastAssistantMessage}
          isStreaming={isGenerating}
          onRegenerate={regenerate}
          onSelectExample={handleSelectExample}
          canRegenerate={messages.some((m) => m.role === "assistant")}
        />
      </main>

      <RefineBar
        onRefine={handleRefine}
        disabled={isGenerating}
        visible={showRefine}
      />
    </div>
  );
}