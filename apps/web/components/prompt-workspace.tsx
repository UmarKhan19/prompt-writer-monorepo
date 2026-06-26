"use client";

import { useChat } from "@ai-sdk/react";
import type { UIMessage } from "ai";
import { DefaultChatTransport } from "ai";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  buildMemoryAwareRequestBody,
  createThreadId,
} from "../lib/chat-memory";
import { GENERATE_PREFIX } from "../lib/constants";
import {
  getAssistantVersions,
  getLastAssistantMessage,
  getLastRefineInstruction,
  getPromptVersions,
  getReasoningFromMessage,
  getStatusLabel,
  getTextFromMessage,
  hasAssistantOutput,
  hasGeneratedPrompt,
} from "../lib/prompt-utils";
import {
  deleteSession,
  getSession,
  loadSessions,
  makeSessionTitle,
  type StoredSession,
  upsertSession,
} from "../lib/thread-storage";
import { ComposeView } from "./compose-view";
import { ErrorBanner } from "./error-banner";
import { Header } from "./header";

import { SessionsSidebar } from "./sessions-sidebar";
import { StudioView } from "./studio-view";

export function PromptWorkspace() {
  const [threadId, setThreadId] = useState(createThreadId);
  const [brief, setBrief] = useState("");
  const [lockedBrief, setLockedBrief] = useState("");
  const [selectedVersion, setSelectedVersion] = useState<number | null>(null);
  const [sessions, setSessions] = useState<StoredSession[]>([]);
  const [sessionsOpen, setSessionsOpen] = useState(false);
  const [copyHighlighted, setCopyHighlighted] = useState(false);
  const [mobileSuccessMessage, setMobileSuccessMessage] = useState<string | null>(
    null,
  );
  const [pendingSession, setPendingSession] = useState<StoredSession | null>(null);
  const [mobilePanel, setMobilePanel] = useState<"brief" | "prompt">("brief");

  const resultPanelRef = useRef<HTMLElement>(null);
  const briefRef = useRef(brief);
  const lockedBriefRef = useRef(lockedBrief);

  useEffect(() => {
    briefRef.current = brief;
  }, [brief]);

  useEffect(() => {
    lockedBriefRef.current = lockedBrief;
  }, [lockedBrief]);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
        prepareSendMessagesRequest({ messages, trigger, messageId, id }) {
          return {
            body: buildMemoryAwareRequestBody({
              messages,
              threadId: id,
              trigger,
              messageId,
            }),
          };
        },
      }),
    [],
  );

  const persistSession = useCallback(
    (thread: string, snapshot: UIMessage[], snapshotBrief: string, snapshotLockedBrief: string) => {
      if (!snapshotLockedBrief.trim() && snapshot.length === 0) return;

      const existing = getSession(thread);

      const record: StoredSession = {
        threadId: thread,
        title: makeSessionTitle(snapshotLockedBrief || snapshotBrief),
        brief: snapshotBrief,
        lockedBrief: snapshotLockedBrief,
        messages: snapshot,
        createdAt: existing?.createdAt ?? Date.now(),
        updatedAt: Date.now(),
      };

      upsertSession(record);
      setSessions(loadSessions());
    },
    [],
  );

  const { messages, error, sendMessage, regenerate, setMessages, status, stop, clearError } =
    useChat({
      id: threadId,
      transport,
      onFinish: ({ messages: finishedMessages, isError }) => {
        if (isError) return;

        persistSession(
          threadId,
          finishedMessages,
          briefRef.current,
          lockedBriefRef.current,
        );
        setSelectedVersion(null);
        setCopyHighlighted(true);
        setMobilePanel("prompt");
        setMobileSuccessMessage("Prompt ready");

        window.setTimeout(() => setCopyHighlighted(false), 2500);
        window.setTimeout(() => setMobileSuccessMessage(null), 4000);
      },
    });

  useEffect(() => {
    setSessions(loadSessions());
  }, []);

  useEffect(() => {
    if (!pendingSession || pendingSession.threadId !== threadId) return;

    setMessages(pendingSession.messages);
    setBrief(pendingSession.brief);
    setLockedBrief(pendingSession.lockedBrief);
    setSelectedVersion(null);
    setPendingSession(null);
    setSessionsOpen(false);
    setMobilePanel("prompt");
  }, [pendingSession, threadId, setMessages]);

  const isGenerating = status === "submitted" || status === "streaming";
  const hasGenerated = hasGeneratedPrompt(messages);
  const phase = hasGenerated || isGenerating ? "studio" : "compose";
  const versions = getPromptVersions(messages);
  const lastAssistantMessage = getLastAssistantMessage(messages);
  const displayedMessage =
    selectedVersion === null
      ? lastAssistantMessage
      : versions.find((entry) => entry.version === selectedVersion)?.assistant;
  const showRefine = hasAssistantOutput(messages) && selectedVersion === null;
  const hasContent = messages.length > 0 || brief.trim().length > 0;
  const streamingReasoning = lastAssistantMessage
    ? getReasoningFromMessage(lastAssistantMessage).trim().length > 0
    : false;
  const streamingOutput = lastAssistantMessage
    ? getTextFromMessage(lastAssistantMessage).trim().length > 0
    : false;
  const statusLabel = isGenerating
    ? getStatusLabel(status, {
        hasReasoning: streamingReasoning,
        hasOutput: streamingOutput,
      })
    : undefined;
  const lastRefine = getLastRefineInstruction(messages);
  const isViewingPastVersion =
    selectedVersion !== null && selectedVersion !== versions.length;
  const sessionTitle = makeSessionTitle(lockedBrief || brief);
  const promptReady = hasAssistantOutput(messages) && !isGenerating;

  useEffect(() => {
    if (isGenerating) {
      setMobilePanel("prompt");
    }
  }, [isGenerating]);

  function handleGenerate() {
    const trimmed = brief.trim();
    if (!trimmed || isGenerating) return;

    setLockedBrief(trimmed);
    setSelectedVersion(null);
    setMobilePanel("prompt");
    sendMessage({
      text: `${GENERATE_PREFIX}${trimmed}`,
    });
  }

  function handleRefine(text: string) {
    if (isGenerating) return;
    setSelectedVersion(null);
    setMobilePanel("prompt");
    sendMessage({ text });
  }

  function resetWorkspace() {
    setThreadId(createThreadId());
    setBrief("");
    setLockedBrief("");
    setSelectedVersion(null);
    setCopyHighlighted(false);
    setMobileSuccessMessage(null);
    setPendingSession(null);
    setMobilePanel("brief");
    clearError();
  }

  function handleNew() {
    if (
      hasContent &&
      !window.confirm(
        "Start over? Your current brief, prompt, and refinements will be cleared.",
      )
    ) {
      return;
    }

    resetWorkspace();
  }

  function handleSelectExample(example: string) {
    if (hasGenerated) return;
    setBrief(example);
  }

  function handleSelectSession(session: StoredSession) {
    if (session.threadId === threadId) {
      setSessionsOpen(false);
      return;
    }

    setPendingSession(session);
    setThreadId(session.threadId);
    clearError();
  }

  function handleDeleteSession(deletedThreadId: string) {
    deleteSession(deletedThreadId);
    setSessions(loadSessions());

    if (deletedThreadId === threadId) {
      resetWorkspace();
    }
  }

  async function handleRegenerate() {
    if (isGenerating) return;
    setSelectedVersion(null);
    setMobilePanel("prompt");
    clearError();
    await regenerate();
  }

  async function handleRetry() {
    clearError();

    if (getLastAssistantMessage(messages)) {
      await handleRegenerate();
      return;
    }

    const lastUser = [...messages].reverse().find((message) => message.role === "user");
    const text = lastUser ? getTextFromMessage(lastUser).trim() : "";
    if (text) {
      await sendMessage({ text });
    }
  }

  return (
    <div className="flex h-dvh max-h-dvh overflow-hidden bg-surface supports-[height:100dvh]:h-dvh supports-[height:100dvh]:max-h-dvh">
      <SessionsSidebar
        sessions={sessions}
        activeThreadId={threadId}
        onSelectSession={handleSelectSession}
        onDeleteSession={handleDeleteSession}
        className="hidden lg:flex"
      />

      {sessionsOpen && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-40 bg-ink/20 lg:hidden"
            aria-label="Close history"
            onClick={() => setSessionsOpen(false)}
          />
          <SessionsSidebar
            sessions={sessions}
            activeThreadId={threadId}
            onSelectSession={handleSelectSession}
            onDeleteSession={handleDeleteSession}
            onClose={() => setSessionsOpen(false)}
            className="fixed inset-y-0 left-0 z-50 flex w-[min(20rem,88vw)] lg:hidden"
          />
        </>
      )}

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header
          onNew={handleNew}
          onToggleSessions={() => setSessionsOpen((open) => !open)}
          hasContent={hasContent}
          sessionsOpen={sessionsOpen}
          sessionTitle={sessionTitle}
          phase={phase}
        />

        {error && (
          <div className="shrink-0 px-4 pt-3 sm:px-5">
            <ErrorBanner
              message={error.message}
              onRetry={handleRetry}
              onDismiss={clearError}
            />
          </div>
        )}

        <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          {phase === "compose" ? (
            <ComposeView
              brief={brief}
              onBriefChange={setBrief}
              onGenerate={handleGenerate}
              onSelectExample={handleSelectExample}
              isGenerating={isGenerating}
            />
          ) : (
            <StudioView
              brief={brief}
              onBriefChange={setBrief}
              onGenerate={handleGenerate}
              onStop={stop}
              isGenerating={isGenerating}
              statusLabel={statusLabel}
              readOnlyBrief={hasGenerated}
              displayedMessage={displayedMessage}
              versions={versions}
              selectedVersion={selectedVersion}
              onSelectVersion={setSelectedVersion}
              isViewingPastVersion={isViewingPastVersion}
              onRegenerate={handleRegenerate}
              canRegenerate={getAssistantVersions(messages).length > 0}
              copyHighlighted={copyHighlighted}
              showRefine={showRefine}
              onRefine={handleRefine}
              refineDisabled={isGenerating || status === "error"}
              lastRefine={lastRefine}
              mobilePanel={mobilePanel}
              onMobilePanelChange={setMobilePanel}
              promptReady={promptReady}
              resultPanelRef={resultPanelRef}
              mobileStatusMessage={
                statusLabel ?? mobileSuccessMessage ?? null
              }
            />
          )}
        </main>
      </div>
    </div>
  );
}