const SESSIONS_KEY = "prompt-writer-sessions-v2";
const MAX_SESSIONS = 20;

export type PromptVersion = {
  id: string;
  runId: string;
  finalPrompt: string;
  parentVersionId?: string;
  refinementInstruction?: string;
  createdAt: number;
};

export type StoredSession = {
  sessionId: string;
  title: string;
  brief: string;
  versions: PromptVersion[];
  createdAt: number;
  updatedAt: number;
};

function readSessions(): StoredSession[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as StoredSession[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeSessions(sessions: StoredSession[]) {
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
}

export function loadSessions(): StoredSession[] {
  return readSessions().sort((a, b) => b.updatedAt - a.updatedAt);
}

export function getSession(sessionId: string): StoredSession | undefined {
  return readSessions().find((session) => session.sessionId === sessionId);
}

export function upsertSession(session: StoredSession) {
  const sessions = readSessions().filter(
    (s) => s.sessionId !== session.sessionId,
  );
  sessions.unshift(session);
  writeSessions(sessions.slice(0, MAX_SESSIONS));
}

export function deleteSession(sessionId: string) {
  const sessions = readSessions().filter((s) => s.sessionId !== sessionId);
  writeSessions(sessions);
}

export function makeSessionTitle(brief: string): string {
  const trimmed = brief.trim();
  if (!trimmed) return "Untitled prompt";
  return trimmed.length > 48 ? `${trimmed.slice(0, 48)}…` : trimmed;
}
