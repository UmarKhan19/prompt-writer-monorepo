import { beforeEach, describe, expect, test } from "bun:test";
import {
  loadSessions,
  upsertSession,
  type StoredSession,
} from "./thread-storage";

class MemoryStorage {
  private values = new Map<string, string>();

  getItem(key: string) {
    return this.values.get(key) ?? null;
  }

  setItem(key: string, value: string) {
    this.values.set(key, value);
  }

  removeItem(key: string) {
    this.values.delete(key);
  }
}

describe("prompt session storage", () => {
  beforeEach(() => {
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: globalThis,
    });
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      value: new MemoryStorage(),
    });
  });

  test("resets chat sessions and stores Product-Native Prompt Versions", () => {
    localStorage.setItem(
      "prompt-writer-sessions",
      JSON.stringify([{ messages: [] }]),
    );

    expect(loadSessions()).toEqual([]);

    const session: StoredSession = {
      sessionId: "session-1",
      title: "Launch plan",
      brief: "Write a launch plan",
      versions: [
        {
          id: "version-1",
          runId: "run-1",
          finalPrompt: "## Launch plan",
          createdAt: 100,
        },
        {
          id: "version-2",
          runId: "run-2",
          finalPrompt: "## Concise launch plan",
          parentVersionId: "version-1",
          refinementInstruction: "Make it more concise",
          createdAt: 200,
        },
      ],
      createdAt: 100,
      updatedAt: 200,
    };

    upsertSession(session);
    expect(loadSessions()).toEqual([session]);
  });
});
