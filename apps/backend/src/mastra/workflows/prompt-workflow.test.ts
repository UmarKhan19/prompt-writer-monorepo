import { describe, expect, test } from "bun:test";
import { parsePromptWorkflowBody, runGeneration } from "./prompt-workflow";

describe("Prompt Workflow", () => {
  test("checks a generated prompt before streaming and returns its run record", async () => {
    const events: unknown[] = [];

    const record = await runGeneration({
      brief: "Write a launch plan",
      runId: "run-1",
      generate: async () => "## Launch plan",
      emit: async (event) => {
        events.push(event);
      },
      now: (() => {
        let time = 100;
        return () => (time += 5);
      })(),
    });

    expect(events).toEqual([
      { type: "run-id", runId: "run-1" },
      { type: "progress", stage: "writing" },
      { type: "progress", stage: "checking" },
      { type: "text", text: "## Launch plan" },
    ]);
    expect(record).toEqual({
      id: "run-1",
      brief: "Write a launch plan",
      finalPrompt: "## Launch plan",
      resolvedModelId: "opencode/deepseek-v4-flash-free",
      stageLatency: { writingMs: 5, checkingMs: 5 },
      runSource: "production",
      createdAt: new Date(125).toISOString(),
    });
  });

  test("rejects an oversized Brief before returning workflow input", () => {
    expect(() =>
      parsePromptWorkflowBody({
        inputData: { kind: "generate", brief: "x".repeat(8_001) },
      }),
    ).toThrow("Brief must contain at most 8000 characters");
  });
});
