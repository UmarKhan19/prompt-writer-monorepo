import type { UIMessage } from "ai";

const SESSIONS_KEY = "prompt-writer-sessions";
const MAX_SESSIONS = 20;

export type StoredSession = {
  threadId: string;
  title: string;
  brief: string;
  lockedBrief: string;
  messages: UIMessage[];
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

export function getSession(threadId: string): StoredSession | undefined {
  return readSessions().find((session) => session.threadId === threadId);
}

export function upsertSession(session: StoredSession) {
  const sessions = readSessions().filter((s) => s.threadId !== session.threadId);
  sessions.unshift(session);
  writeSessions(sessions.slice(0, MAX_SESSIONS));
}

export function deleteSession(threadId: string) {
  const sessions = readSessions().filter((s) => s.threadId !== threadId);
  writeSessions(sessions);
}

export function makeSessionTitle(brief: string): string {
  const trimmed = brief.trim();
  if (!trimmed) return "Untitled prompt";
  return trimmed.length > 48 ? `${trimmed.slice(0, 48)}…` : trimmed;
}