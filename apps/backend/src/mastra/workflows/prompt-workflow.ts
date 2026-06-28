import { createStep, createWorkflow } from "@mastra/core/workflows";
import { z } from "zod";
import promptClassifierAgent, {
  promptClassificationSchema,
} from "../agents/prompt-classifier-agent";
import promptWriterAgent, {
  PROMPT_WORKFLOW_MODEL_ID,
  structuredWriterResultSchema,
} from "../agents/prompt-writer-agent";
import {
  criticInputSchema,
  promptRubricScorer,
} from "../scorers/prompt-rubric-scorer";

const briefSchema = z
  .string()
  .trim()
  .min(1, "Brief is required")
  .max(8_000, "Brief must contain at most 8000 characters");
const sourceVersionIdSchema = z
  .string()
  .trim()
  .min(1, "Source version ID is required");
const sourcePromptSnapshotSchema = z
  .string()
  .min(1, "Source prompt snapshot is required")
  .max(40_000, "Source prompt snapshot must contain at most 40000 characters");

export const generationRequestSchema = z.object({
  kind: z.literal("generate"),
  brief: briefSchema,
});

export const regenerationRequestSchema = z.object({
  kind: z.literal("regenerate"),
  brief: briefSchema,
  sourceVersionId: sourceVersionIdSchema,
  sourcePromptSnapshot: sourcePromptSnapshotSchema,
});

export const refinementRequestSchema = z.object({
  kind: z.literal("refine"),
  brief: briefSchema,
  sourceVersionId: sourceVersionIdSchema,
  sourcePromptSnapshot: sourcePromptSnapshotSchema,
  instruction: z.string().trim().min(1, "Refinement instruction is required"),
});

export const promptWorkflowRequestSchema = z.discriminatedUnion("kind", [
  generationRequestSchema,
  regenerationRequestSchema,
  refinementRequestSchema,
]);

export function buildPromptWriterInput(
  request: z.infer<typeof promptWorkflowRequestSchema>,
) {
  if (request.kind !== "refine") return request.brief;

  return `Revise the existing prompt according to the refinement instruction while preserving the original brief's goal.

Original brief:
${request.brief}

Existing prompt:
${request.sourcePromptSnapshot}

Refinement instruction:
${request.instruction}`;
}

const promptWorkflowBodySchema = z.object({
  inputData: promptWorkflowRequestSchema,
});

export function parsePromptWorkflowBody(body: unknown) {
  return promptWorkflowBodySchema.parse(body);
}

export function resolveRunSource(value: unknown): "production" | "eval" {
  return value === "eval" ? "eval" : "production";
}

export async function streamPromptWords(
  text: string,
  writeDelta: (delta: string) => Promise<void>,
) {
  for (const word of text.match(/\s*\S+\s*/g) ?? (text ? [text] : [])) {
    await writeDelta(word);
  }
}

export const promptRunRecordSchema = z.object({
  id: z.string(),
  request: promptWorkflowRequestSchema,
  classification: promptClassificationSchema.nullable(),
  firstDraft: structuredWriterResultSchema,
  revisedDraft: structuredWriterResultSchema.nullable(),
  critique: z.object({
    initial: z
      .object({ score: z.number(), reason: z.string().optional() })
      .nullable(),
    revised: z
      .object({ score: z.number(), reason: z.string().optional() })
      .nullable(),
  }),
  finalPrompt: z.string(),
  resolvedModelId: z.string(),
  stageLatency: z.record(z.string(), z.number()),
  stageTokenUsage: z.record(z.string(), z.unknown()),
  warnings: z.array(z.string()),
  degradationFlags: z.array(z.string()),
  runSource: z.enum(["production", "eval"]),
  createdAt: z.string(),
});

type WorkflowEvent =
  | { type: "run-id"; runId: string }
  | {
      type: "progress";
      stage: "classifying" | "writing" | "checking" | "revising";
    }
  | { type: "text"; text: string };

type GeneratedResult<T> = {
  result: T;
  usage?: unknown;
};

type RunPromptRequestOptions = {
  request: z.infer<typeof promptWorkflowRequestSchema>;
  runId: string;
  classify: () => Promise<
    GeneratedResult<z.infer<typeof promptClassificationSchema>>
  >;
  generate: (input: {
    request: z.infer<typeof promptWorkflowRequestSchema>;
    classification: z.infer<typeof promptClassificationSchema> | null;
    previousPrompt?: string;
    feedback?: string;
  }) => Promise<GeneratedResult<z.infer<typeof structuredWriterResultSchema>>>;
  score: (
    input: z.infer<typeof criticInputSchema>,
  ) => Promise<{ score: number; reason?: string }>;
  emit: (event: WorkflowEvent) => Promise<void>;
  now?: () => number;
  resolvedModelId?: string;
  runSource?: "production" | "eval";
};

export async function runPromptRequest({
  request,
  runId,
  classify,
  generate,
  score,
  emit,
  now = Date.now,
  resolvedModelId = PROMPT_WORKFLOW_MODEL_ID,
  runSource = "production",
}: RunPromptRequestOptions): Promise<z.infer<typeof promptRunRecordSchema>> {
  const warnings: string[] = [];
  const degradationFlags: string[] = [];
  const stageLatency: Record<string, number> = {};
  const stageTokenUsage: Record<string, unknown> = {};

  await emit({ type: "run-id", runId });
  await emit({ type: "progress", stage: "classifying" });

  const classifyingStartedAt = now();
  let classification: z.infer<typeof promptClassificationSchema> | null = null;
  try {
    const classified = await classify();
    classification = classified.result;
    if (classified.usage !== undefined) {
      stageTokenUsage.classifying = classified.usage;
    }
  } catch {
    warnings.push("Prompt classification failed; writing from the request.");
    degradationFlags.push("classifier-failed");
  }
  stageLatency.classifyingMs = now() - classifyingStartedAt;

  await emit({ type: "progress", stage: "writing" });

  const writingStartedAt = now();
  const firstDraftResult = await generate({ request, classification });
  stageLatency.writingMs = now() - writingStartedAt;
  if (firstDraftResult.usage !== undefined) {
    stageTokenUsage.writing = firstDraftResult.usage;
  }

  await emit({ type: "progress", stage: "checking" });
  const checkingStartedAt = now();
  let initialCritique: { score: number; reason?: string } | null = null;
  let revisedCritique: { score: number; reason?: string } | null = null;
  let revisedDraftResult: GeneratedResult<
    z.infer<typeof structuredWriterResultSchema>
  > | null = null;

  try {
    initialCritique = await score({
      request,
      classification,
      finalPrompt: firstDraftResult.result.finalPrompt,
    });
  } catch {
    warnings.push("Prompt quality check failed; returning the writer draft.");
    degradationFlags.push("critic-failed");
  }
  stageLatency.checkingMs = now() - checkingStartedAt;

  if (initialCritique && initialCritique.score < 1) {
    await emit({ type: "progress", stage: "revising" });
    const revisingStartedAt = now();
    revisedDraftResult = await generate({
      request,
      classification,
      previousPrompt: firstDraftResult.result.finalPrompt,
      feedback: initialCritique.reason,
    });
    stageLatency.revisingMs = now() - revisingStartedAt;
    if (revisedDraftResult.usage !== undefined) {
      stageTokenUsage.revising = revisedDraftResult.usage;
    }

    await emit({ type: "progress", stage: "checking" });
    const revisedCheckingStartedAt = now();
    try {
      revisedCritique = await score({
        request,
        classification,
        finalPrompt: revisedDraftResult.result.finalPrompt,
      });
      if (revisedCritique.score < 1) {
        warnings.push("Revised prompt did not pass the quality gate.");
      }
    } catch {
      warnings.push(
        "Revised prompt quality check failed; returning the revised draft.",
      );
      degradationFlags.push("critic-failed");
    }
    stageLatency.checkingMs += now() - revisedCheckingStartedAt;
  }

  const finalDraft = revisedDraftResult?.result ?? firstDraftResult.result;
  await emit({ type: "text", text: finalDraft.finalPrompt });

  return {
    id: runId,
    request,
    classification,
    firstDraft: firstDraftResult.result,
    revisedDraft: revisedDraftResult?.result ?? null,
    critique: { initial: initialCritique, revised: revisedCritique },
    finalPrompt: finalDraft.finalPrompt,
    resolvedModelId,
    stageLatency,
    stageTokenUsage,
    warnings,
    degradationFlags,
    runSource,
    createdAt: new Date(now()).toISOString(),
  };
}

const generatePrompt = createStep({
  id: "generate-prompt",
  inputSchema: promptWorkflowRequestSchema,
  outputSchema: promptRunRecordSchema,
  execute: async ({ inputData, runId, writer, requestContext }) =>
    runPromptRequest({
      request: inputData,
      runId,
      runSource: resolveRunSource(requestContext.get("runSource")),
      classify: async () => {
        const result = await promptClassifierAgent.generate(inputData.brief, {
          structuredOutput: {
            schema: promptClassificationSchema,
            jsonPromptInjection: true,
          },
        });
        return { result: result.object, usage: result.usage };
      },
      generate: async ({ classification, previousPrompt, feedback }) => {
        const result = await promptWriterAgent.generate(
          `${buildPromptWriterInput(inputData)}

Internal classifier guidance:
${classification ? JSON.stringify(classification) : "Unavailable; write directly from the request."}
${
  previousPrompt
    ? `
Revise this draft once:
${previousPrompt}

Scorer feedback:
${feedback ?? "Improve the draft against the quality rubric."}`
    : ""
}`,
          {
            structuredOutput: {
              schema: structuredWriterResultSchema,
              jsonPromptInjection: true,
            },
          },
        );
        return { result: result.object, usage: result.usage };
      },
      score: async ({ request, classification, finalPrompt }) => {
        const result = await promptRubricScorer.run({
          input: { request, classification },
          output: { finalPrompt },
        });
        return { score: result.score, reason: result.reason };
      },
      emit: async (event) => {
        if (event.type === "run-id") {
          await writer.custom({
            type: "data-run-id",
            data: { runId: event.runId },
            transient: true,
          });
          return;
        }

        if (event.type === "progress") {
          await writer.custom({
            type: "data-progress",
            data: { stage: event.stage },
            transient: true,
          });
          return;
        }

        const textPartId = `${runId}-final-prompt`;
        await writer.write({
          type: "text-start",
          runId,
          from: "WORKFLOW",
          payload: { id: textPartId },
        });
        await streamPromptWords(event.text, async (text) => {
          await writer.write({
            type: "text-delta",
            runId,
            from: "WORKFLOW",
            payload: { id: textPartId, text },
          });
        });
        await writer.write({
          type: "text-end",
          runId,
          from: "WORKFLOW",
          payload: { id: textPartId },
        });
      },
    }),
});

export const promptWorkflow = createWorkflow({
  id: "prompt-workflow",
  inputSchema: promptWorkflowRequestSchema,
  outputSchema: promptRunRecordSchema,
})
  .then(generatePrompt)
  .commit();
