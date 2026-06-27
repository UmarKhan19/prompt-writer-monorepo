import { describe, expect, test } from "bun:test";
import {
  buildPromptWriterInput,
  parsePromptWorkflowBody,
  runPromptRequest,
} from "./prompt-workflow";

describe("Prompt Workflow", () => {
  test("checks a generated prompt before streaming and returns its run record", async () => {
    const events: unknown[] = [];

    const record = await runPromptRequest({
      request: { kind: "generate", brief: "Write a launch plan" },
      runId: "run-1",
      generate: async () => ({
        text: "## Launch plan",
        usage: { inputTokens: 12, outputTokens: 34, totalTokens: 46 },
      }),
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
      request: { kind: "generate", brief: "Write a launch plan" },
      finalPrompt: "## Launch plan",
      resolvedModelId: "opencode/deepseek-v4-flash-free",
      stageLatency: { writingMs: 5, checkingMs: 5 },
      stageTokenUsage: {
        writing: { inputTokens: 12, outputTokens: 34, totalTokens: 46 },
      },
      warnings: [],
      degradationFlags: [],
      runSource: "production",
      createdAt: new Date(125).toISOString(),
    });
  });

  test("stores regeneration lineage without changing the gated stream", async () => {
    const events: unknown[] = [];
    const request = {
      kind: "regenerate" as const,
      brief: "Write a launch plan",
      sourceVersionId: "version-1",
      sourcePromptSnapshot: "## Existing launch plan",
    };

    const record = await runPromptRequest({
      request,
      runId: "run-2",
      generate: async () => ({ text: "## Alternate launch plan" }),
      emit: async (event) => {
        events.push(event);
      },
    });

    expect(events).toEqual([
      { type: "run-id", runId: "run-2" },
      { type: "progress", stage: "writing" },
      { type: "progress", stage: "checking" },
      { type: "text", text: "## Alternate launch plan" },
    ]);
    expect(record.request).toEqual(request);
    expect(record.stageTokenUsage).toEqual({});
    expect(record.runSource).toBe("production");
  });

  test("refines a source prompt without changing the gated stream", async () => {
    const events: unknown[] = [];
    const request = {
      kind: "refine" as const,
      brief: "Write a launch plan",
      sourceVersionId: "version-1",
      sourcePromptSnapshot: "## Existing launch plan",
      instruction: "Make it more concise",
    };

    const record = await runPromptRequest({
      request,
      runId: "run-3",
      generate: async () => ({ text: "## Concise launch plan" }),
      emit: async (event) => {
        events.push(event);
      },
    });

    expect(events).toEqual([
      { type: "run-id", runId: "run-3" },
      { type: "progress", stage: "writing" },
      { type: "progress", stage: "checking" },
      { type: "text", text: "## Concise launch plan" },
    ]);
    expect(record.request).toEqual(request);
    expect(record.finalPrompt).toBe("## Concise launch plan");
  });

  test("rejects an oversized Brief before returning workflow input", () => {
    expect(() =>
      parsePromptWorkflowBody({
        inputData: { kind: "generate", brief: "x".repeat(8_001) },
      }),
    ).toThrow("Brief must contain at most 8000 characters");
  });

  test("accepts regeneration lineage and rejects oversized source prompts", () => {
    expect(
      parsePromptWorkflowBody({
        inputData: {
          kind: "regenerate",
          brief: "Write a launch plan",
          sourceVersionId: "version-1",
          sourcePromptSnapshot: "\n## Existing launch plan\n",
        },
      }),
    ).toEqual({
      inputData: {
        kind: "regenerate",
        brief: "Write a launch plan",
        sourceVersionId: "version-1",
        sourcePromptSnapshot: "\n## Existing launch plan\n",
      },
    });

    expect(() =>
      parsePromptWorkflowBody({
        inputData: {
          kind: "regenerate",
          brief: "Write a launch plan",
          sourceVersionId: "version-1",
          sourcePromptSnapshot: "x".repeat(40_001),
        },
      }),
    ).toThrow("Source prompt snapshot must contain at most 40000 characters");
  });

  test("accepts refinement input and rejects missing fields before streaming", () => {
    expect(
      parsePromptWorkflowBody({
        inputData: {
          kind: "refine",
          brief: "Write a launch plan",
          sourceVersionId: "version-1",
          sourcePromptSnapshot: "## Existing launch plan",
          instruction: "Make it more concise",
        },
      }),
    ).toEqual({
      inputData: {
        kind: "refine",
        brief: "Write a launch plan",
        sourceVersionId: "version-1",
        sourcePromptSnapshot: "## Existing launch plan",
        instruction: "Make it more concise",
      },
    });

    expect(() =>
      parsePromptWorkflowBody({
        inputData: {
          kind: "refine",
          brief: "Write a launch plan",
          sourceVersionId: "version-1",
          sourcePromptSnapshot: "## Existing launch plan",
        },
      }),
    ).toThrow();

    expect(() =>
      parsePromptWorkflowBody({
        inputData: {
          kind: "refine",
          brief: "Write a launch plan",
          sourceVersionId: "version-1",
          sourcePromptSnapshot: "x".repeat(40_001),
          instruction: "Make it more concise",
        },
      }),
    ).toThrow("Source prompt snapshot must contain at most 40000 characters");
  });

  test("gives the writer the source prompt and refinement instruction", () => {
    const input = buildPromptWriterInput({
      kind: "refine",
      brief: "Write a launch plan",
      sourceVersionId: "version-1",
      sourcePromptSnapshot: "## Existing launch plan",
      instruction: "Make it more concise",
    });

    expect(input).toContain("Write a launch plan");
    expect(input).toContain("## Existing launch plan");
    expect(input).toContain("Make it more concise");
  });
});
