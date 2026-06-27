"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useEffect, useMemo, useRef, useState } from "react";
import { getTextFromMessage } from "../lib/prompt-utils";
import {
  deleteSession,
  getSession,
  loadSessions,
  makeSessionTitle,
  type PromptVersion,
  type StoredSession,
  upsertSession,
} from "../lib/thread-storage";
import { ComposeView } from "./compose-view";
import { ErrorBanner } from "./error-banner";
import { Header } from "./header";
import { SessionsSidebar } from "./sessions-sidebar";
import { StudioView } from "./studio-view";

type WorkflowStage = "classifying" | "writing" | "checking" | "revising";
type PromptWorkflowData = {
  "run-id": { runId: string };
  progress: { stage: WorkflowStage };
};
type PromptWorkflowMessage = UIMessage<never, PromptWorkflowData>;
type PromptWorkflowRequest =
  | { kind: "generate"; brief: string }
  | {
      kind: "regenerate";
      brief: string;
      sourceVersionId: string;
      sourcePromptSnapshot: string;
    }
  | {
      kind: "refine";
      brief: string;
      sourceVersionId: string;
      sourcePromptSnapshot: string;
      instruction: string;
    };

const stageLabels: Record<WorkflowStage, string> = {
  classifying: "Understanding your brief…",
  writing: "Writing your prompt…",
  checking: "Checking quality…",
  revising: "Improving your prompt…",
};

function createId() {
  return crypto.randomUUID();
}

export function PromptWorkspace() {
  const [sessionId, setSessionId] = useState(createId);
  const [brief, setBrief] = useState("");
  const [lockedBrief, setLockedBrief] = useState("");
  const [versions, setVersions] = useState<PromptVersion[]>([]);
  const [selectedVersion, setSelectedVersion] = useState<number | null>(null);
  const [sessions, setSessions] = useState<StoredSession[]>([]);
  const [sessionsOpen, setSessionsOpen] = useState(false);
  const [copyHighlighted, setCopyHighlighted] = useState(false);
  const [mobileSuccessMessage, setMobileSuccessMessage] = useState<
    string | null
  >(null);
  const [mobilePanel, setMobilePanel] = useState<"brief" | "prompt">("brief");
  const [progress, setProgress] = useState<WorkflowStage | null>(null);
  const [workflowError, setWorkflowError] = useState<string | null>(null);

  const resultPanelRef = useRef<HTMLElement>(null);
  const briefRef = useRef(brief);
  const lockedBriefRef = useRef(lockedBrief);
  const versionsRef = useRef(versions);
  const runIdRef = useRef<string | null>(null);
  const pendingRequestRef = useRef<PromptWorkflowRequest | null>(null);

  useEffect(() => {
    briefRef.current = brief;
  }, [brief]);

  useEffect(() => {
    lockedBriefRef.current = lockedBrief;
  }, [lockedBrief]);

  useEffect(() => {
    versionsRef.current = versions;
  }, [versions]);

  const transport = useMemo(
    () =>
      new DefaultChatTransport<PromptWorkflowMessage>({
        api: "/api/prompt-workflow",
        prepareSendMessagesRequest({ messages }) {
          const lastMessage = messages[messages.length - 1];
          return {
            body: {
              inputData: pendingRequestRef.current ?? {
                kind: "generate",
                brief: lastMessage ? getTextFromMessage(lastMessage) : "",
              },
            },
          };
        },
      }),
    [],
  );

  const {
    messages,
    error,
    sendMessage,
    setMessages,
    status,
    stop,
    clearError,
  } = useChat<PromptWorkflowMessage>({
    id: sessionId,
    transport,
    onData: (part) => {
      if (part.type === "data-run-id") {
        runIdRef.current = part.data.runId;
      }
      if (part.type === "data-progress") {
        setProgress(part.data.stage);
      }
    },
    onFinish: ({ message, isError }) => {
      if (isError) return;

      const finalPrompt = getTextFromMessage(message).trim();
      const runId = runIdRef.current;
      const completedRequest = pendingRequestRef.current;
      if (!finalPrompt || !runId) {
        setWorkflowError("The workflow finished without a prompt or run ID.");
        return;
      }

      const nextVersions = [
        ...versionsRef.current,
        {
          id: createId(),
          runId,
          finalPrompt,
          ...((completedRequest?.kind === "regenerate" ||
            completedRequest?.kind === "refine") && {
            parentVersionId: completedRequest.sourceVersionId,
          }),
          ...(completedRequest?.kind === "refine" && {
            refinementInstruction: completedRequest.instruction,
          }),
          createdAt: Date.now(),
        },
      ];
      const snapshotBrief = lockedBriefRef.current || briefRef.current;
      const existing = getSession(sessionId);
      const record: StoredSession = {
        sessionId,
        title: makeSessionTitle(snapshotBrief),
        brief: snapshotBrief,
        versions: nextVersions,
        createdAt: existing?.createdAt ?? Date.now(),
        updatedAt: Date.now(),
      };

      setVersions(nextVersions);
      versionsRef.current = nextVersions;
      upsertSession(record);
      setSessions(loadSessions());
      setMessages([]);
      setProgress(null);
      setSelectedVersion(null);
      setCopyHighlighted(true);
      setMobilePanel("prompt");
      setMobileSuccessMessage("Prompt ready");
      pendingRequestRef.current = null;

      window.setTimeout(() => setCopyHighlighted(false), 2500);
      window.setTimeout(() => setMobileSuccessMessage(null), 4000);
    },
  });

  useEffect(() => {
    setSessions(loadSessions());
  }, []);

  const isGenerating = status === "submitted" || status === "streaming";
  const streamingMessage = [...messages]
    .reverse()
    .find((message) => message.role === "assistant");
  const streamingPrompt = streamingMessage
    ? getTextFromMessage(streamingMessage)
    : "";
  const selectedPrompt =
    selectedVersion === null
      ? versions[versions.length - 1]?.finalPrompt
      : versions[selectedVersion - 1]?.finalPrompt;
  const selectedPromptVersion =
    selectedVersion === null
      ? versions[versions.length - 1]
      : versions[selectedVersion - 1];
  const displayedPrompt = isGenerating
    ? streamingPrompt
    : (selectedPrompt ?? "");
  const hasGenerated = versions.length > 0;
  const phase = hasGenerated || isGenerating ? "studio" : "compose";
  const hasContent = hasGenerated || brief.trim().length > 0;
  const isViewingPastVersion =
    selectedVersion !== null && selectedVersion !== versions.length;
  const sessionTitle = makeSessionTitle(lockedBrief || brief);
  const promptReady = hasGenerated && !isGenerating;
  const statusLabel =
    progress !== null
      ? stageLabels[progress]
      : isGenerating
        ? "Starting…"
        : undefined;
  const visibleError = workflowError ?? error?.message;

  function dismissError() {
    setWorkflowError(null);
    clearError();
  }

  function submitRequest(request: PromptWorkflowRequest) {
    if (isGenerating) return;

    pendingRequestRef.current = request;
    setLockedBrief(request.brief);
    setSelectedVersion(null);
    setMobilePanel("prompt");
    setWorkflowError(null);
    setProgress(null);
    runIdRef.current = null;
    void sendMessage({ text: request.brief });
  }

  function handleGenerate() {
    const trimmed = brief.trim();
    if (!trimmed) return;
    submitRequest({ kind: "generate", brief: trimmed });
  }

  function handleRegenerate() {
    const snapshotBrief = (lockedBrief || brief).trim();
    if (!snapshotBrief || !selectedPromptVersion) return;

    submitRequest({
      kind: "regenerate",
      brief: snapshotBrief,
      sourceVersionId: selectedPromptVersion.id,
      sourcePromptSnapshot: selectedPromptVersion.finalPrompt,
    });
  }

  function handleRefine(instruction: string) {
    const snapshotBrief = (lockedBrief || brief).trim();
    if (!snapshotBrief || !selectedPromptVersion) return;

    submitRequest({
      kind: "refine",
      brief: snapshotBrief,
      sourceVersionId: selectedPromptVersion.id,
      sourcePromptSnapshot: selectedPromptVersion.finalPrompt,
      instruction,
    });
  }

  function handleRetry() {
    const request = pendingRequestRef.current;
    if (request) submitRequest(request);
    else handleGenerate();
  }

  function resetWorkspace() {
    setSessionId(createId());
    setBrief("");
    setLockedBrief("");
    setVersions([]);
    versionsRef.current = [];
    setMessages([]);
    setSelectedVersion(null);
    setCopyHighlighted(false);
    setMobileSuccessMessage(null);
    setMobilePanel("brief");
    setProgress(null);
    pendingRequestRef.current = null;
    dismissError();
  }

  function handleNew() {
    if (
      hasContent &&
      !window.confirm(
        "Start over? Your current brief and generated prompt will be cleared.",
      )
    ) {
      return;
    }
    resetWorkspace();
  }

  function handleSelectExample(example: string) {
    if (!hasGenerated) setBrief(example);
  }

  function handleSelectSession(session: StoredSession) {
    if (session.sessionId === sessionId) {
      setSessionsOpen(false);
      return;
    }
    setMessages([]);
    setBrief(session.brief);
    setLockedBrief(session.brief);
    setVersions(session.versions);
    versionsRef.current = session.versions;
    setSelectedVersion(null);
    setSessionsOpen(false);
    setMobilePanel("prompt");
    setSessionId(session.sessionId);
    dismissError();
  }

  function handleDeleteSession(deletedSessionId: string) {
    deleteSession(deletedSessionId);
    setSessions(loadSessions());
    if (deletedSessionId === sessionId) resetWorkspace();
  }

  return (
    <div className="flex h-dvh max-h-dvh overflow-hidden bg-surface supports-[height:100dvh]:h-dvh supports-[height:100dvh]:max-h-dvh">
      <SessionsSidebar
        sessions={sessions}
        activeSessionId={sessionId}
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
            activeSessionId={sessionId}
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

        {visibleError && (
          <div className="shrink-0 px-4 pt-3 sm:px-5">
            <ErrorBanner
              message={visibleError}
              onRetry={handleRetry}
              onDismiss={dismissError}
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
              displayedPrompt={displayedPrompt}
              onRegenerate={handleRegenerate}
              onRefine={handleRefine}
              versions={versions}
              selectedVersion={selectedVersion}
              onSelectVersion={setSelectedVersion}
              isViewingPastVersion={isViewingPastVersion}
              copyHighlighted={copyHighlighted}
              mobilePanel={mobilePanel}
              onMobilePanelChange={setMobilePanel}
              promptReady={promptReady}
              resultPanelRef={resultPanelRef}
              mobileStatusMessage={statusLabel ?? mobileSuccessMessage}
            />
          )}
        </main>
      </div>
    </div>
  );
}
