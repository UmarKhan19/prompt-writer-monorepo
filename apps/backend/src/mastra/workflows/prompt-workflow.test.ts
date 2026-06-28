import { describe, expect, test } from "bun:test";
import {
  buildPromptWriterInput,
  parsePromptWorkflowBody,
  resolveRunSource,
  runPromptRequest,
  streamPromptWords,
} from "./prompt-workflow";
import { promptRubricScorer } from "../scorers/prompt-rubric-scorer";

function passedEvents(runId: string, text: string) {
  return [
    { type: "run-id", runId },
    { type: "progress", stage: "classifying" },
    { type: "progress", stage: "writing" },
    { type: "progress", stage: "checking" },
    { type: "text", text },
  ];
}

function successfulSteps(
  finalPrompt: string,
  classification: {
    intent: string;
    outputShape: string;
    missingContext: string[];
    writingPriorities: string[];
  },
  events: unknown[],
) {
  return {
    classify: async () => ({ result: classification }),
    generate: async () => ({
      result: { finalPrompt, assumptions: [], omittedContext: [] },
    }),
    score: async () => ({ score: 1, reason: "Passed." }),
    emit: async (event: unknown) => {
      events.push(event);
    },
  };
}

describe("Prompt Workflow", () => {
  test("streams an approved prompt one word at a time without changing it", async () => {
    const deltas: string[] = [];
    const prompt = "Write a detailed launch plan.\nInclude owners.";

    await streamPromptWords(prompt, async (delta) => {
      deltas.push(delta);
    });

    expect(deltas).toEqual([
      "Write ",
      "a ",
      "detailed ",
      "launch ",
      "plan.\n",
      "Include ",
      "owners.",
    ]);
    expect(deltas.join("")).toBe(prompt);
  });

  test("marks only explicit evaluation runs as eval", () => {
    expect(resolveRunSource("eval")).toBe("eval");
    expect(resolveRunSource(undefined)).toBe("production");
  });

  test("uses prompt injection for models without native structured output", () => {
    expect(promptRubricScorer.judge?.jsonPromptInjection).toBe(true);
  });

  test("checks a generated prompt before streaming and returns its run record", async () => {
    const events: unknown[] = [];
    const criticInputs: unknown[] = [];

    const record = await runPromptRequest({
      request: { kind: "generate", brief: "Write a launch plan" },
      runId: "run-1",
      classify: async () => ({
        result: {
          intent: "Create an actionable launch plan",
          outputShape: "Markdown plan",
          missingContext: ["Launch date"],
          writingPriorities: ["Clear owners", "Measurable milestones"],
        },
        usage: { inputTokens: 4, outputTokens: 8, totalTokens: 12 },
      }),
      generate: async () => ({
        result: {
          finalPrompt: "## Launch plan",
          assumptions: ["Use a four-week timeline"],
          omittedContext: ["Exact launch date"],
        },
        usage: { inputTokens: 12, outputTokens: 34, totalTokens: 46 },
      }),
      score: async (input) => {
        criticInputs.push(input);
        return { score: 1, reason: "The prompt is actionable and complete." };
      },
      emit: async (event) => {
        events.push(event);
      },
      now: (() => {
        let time = 100;
        return () => (time += 5);
      })(),
    });

    expect(events).toEqual(passedEvents("run-1", "## Launch plan"));
    expect(criticInputs).toEqual([
      {
        request: { kind: "generate", brief: "Write a launch plan" },
        classification: {
          intent: "Create an actionable launch plan",
          outputShape: "Markdown plan",
          missingContext: ["Launch date"],
          writingPriorities: ["Clear owners", "Measurable milestones"],
        },
        finalPrompt: "## Launch plan",
      },
    ]);
    expect(record).toEqual({
      id: "run-1",
      request: { kind: "generate", brief: "Write a launch plan" },
      classification: {
        intent: "Create an actionable launch plan",
        outputShape: "Markdown plan",
        missingContext: ["Launch date"],
        writingPriorities: ["Clear owners", "Measurable milestones"],
      },
      firstDraft: {
        finalPrompt: "## Launch plan",
        assumptions: ["Use a four-week timeline"],
        omittedContext: ["Exact launch date"],
      },
      revisedDraft: null,
      critique: {
        initial: {
          score: 1,
          reason: "The prompt is actionable and complete.",
        },
        revised: null,
      },
      finalPrompt: "## Launch plan",
      resolvedModelId: "opencode/deepseek-v4-flash-free",
      stageLatency: { classifyingMs: 5, writingMs: 5, checkingMs: 5 },
      stageTokenUsage: {
        classifying: { inputTokens: 4, outputTokens: 8, totalTokens: 12 },
        writing: { inputTokens: 12, outputTokens: 34, totalTokens: 46 },
      },
      warnings: [],
      degradationFlags: [],
      runSource: "production",
      createdAt: new Date(135).toISOString(),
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
      ...successfulSteps(
        "## Alternate launch plan",
        {
          intent: "Create an alternate launch plan",
          outputShape: "Markdown plan",
          missingContext: [],
          writingPriorities: ["Useful variation"],
        },
        events,
      ),
    });

    expect(events).toEqual(passedEvents("run-2", "## Alternate launch plan"));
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
      ...successfulSteps(
        "## Concise launch plan",
        {
          intent: "Refine a launch plan",
          outputShape: "Concise markdown plan",
          missingContext: [],
          writingPriorities: ["Conciseness"],
        },
        events,
      ),
    });

    expect(events).toEqual(passedEvents("run-3", "## Concise launch plan"));
    expect(record.request).toEqual(request);
    expect(record.finalPrompt).toBe("## Concise launch plan");
  });

  test("revises a failed draft once and returns the revision after a second failure", async () => {
    const events: unknown[] = [];
    const writerInputs: unknown[] = [];
    let draftNumber = 0;

    const record = await runPromptRequest({
      request: { kind: "generate", brief: "Write a launch plan" },
      runId: "run-revise",
      classify: async () => ({
        result: {
          intent: "Create a launch plan",
          outputShape: "Markdown plan",
          missingContext: [],
          writingPriorities: ["Actionable steps"],
        },
      }),
      generate: async (input) => {
        writerInputs.push(input);
        draftNumber += 1;
        return {
          result: {
            finalPrompt: `Draft ${draftNumber}`,
            assumptions: [],
            omittedContext: [],
          },
        };
      },
      score: async () => ({ score: 0, reason: "Needs clearer steps." }),
      emit: async (event) => {
        events.push(event);
      },
    });

    expect(writerInputs).toHaveLength(2);
    expect(writerInputs[1]).toMatchObject({
      previousPrompt: "Draft 1",
      feedback: "Needs clearer steps.",
    });
    expect(events).toEqual([
      { type: "run-id", runId: "run-revise" },
      { type: "progress", stage: "classifying" },
      { type: "progress", stage: "writing" },
      { type: "progress", stage: "checking" },
      { type: "progress", stage: "revising" },
      { type: "progress", stage: "checking" },
      { type: "text", text: "Draft 2" },
    ]);
    expect(record.revisedDraft?.finalPrompt).toBe("Draft 2");
    expect(record.finalPrompt).toBe("Draft 2");
    expect(record.warnings).toEqual([
      "Revised prompt did not pass the quality gate.",
    ]);
  });

  test("writes directly from the request when classification fails", async () => {
    const writerInputs: unknown[] = [];

    const record = await runPromptRequest({
      request: { kind: "generate", brief: "Write a launch plan" },
      runId: "run-classifier-failure",
      classify: async () => {
        throw new Error("Classifier unavailable");
      },
      generate: async (input) => {
        writerInputs.push(input);
        return {
          result: {
            finalPrompt: "## Launch plan",
            assumptions: [],
            omittedContext: [],
          },
        };
      },
      score: async () => ({ score: 1, reason: "Passed." }),
      emit: async () => {},
    });

    expect(writerInputs).toEqual([
      {
        request: { kind: "generate", brief: "Write a launch plan" },
        classification: null,
      },
    ]);
    expect(record.classification).toBeNull();
    expect(record.degradationFlags).toEqual(["classifier-failed"]);
    expect(record.finalPrompt).toBe("## Launch plan");
  });

  test("returns the writer draft when the quality check fails", async () => {
    const events: unknown[] = [];

    const record = await runPromptRequest({
      request: { kind: "generate", brief: "Write a launch plan" },
      runId: "run-critic-failure",
      classify: async () => ({
        result: {
          intent: "Create a launch plan",
          outputShape: "Markdown plan",
          missingContext: [],
          writingPriorities: ["Actionable steps"],
        },
      }),
      generate: async () => ({
        result: {
          finalPrompt: "## Launch plan",
          assumptions: [],
          omittedContext: [],
        },
      }),
      score: async () => {
        throw new Error("Scorer unavailable");
      },
      emit: async (event) => {
        events.push(event);
      },
    });

    expect(record.critique.initial).toBeNull();
    expect(record.degradationFlags).toEqual(["critic-failed"]);
    expect(events.at(-1)).toEqual({ type: "text", text: "## Launch plan" });
  });

  test("fails the request when the writer fails", async () => {
    await expect(
      runPromptRequest({
        request: { kind: "generate", brief: "Write a launch plan" },
        runId: "run-writer-failure",
        classify: async () => ({
          result: {
            intent: "Create a launch plan",
            outputShape: "Markdown plan",
            missingContext: [],
            writingPriorities: ["Actionable steps"],
          },
        }),
        generate: async () => {
          throw new Error("Writer unavailable");
        },
        score: async () => ({ score: 1, reason: "Passed." }),
        emit: async () => {},
      }),
    ).rejects.toThrow("Writer unavailable");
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
