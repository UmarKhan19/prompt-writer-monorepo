import { createStep, createWorkflow } from "@mastra/core/workflows";
import { z } from "zod";
import promptWriterAgent, {
  PROMPT_WORKFLOW_MODEL_ID,
} from "../agents/prompt-writer-agent";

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

export const promptRunRecordSchema = z.object({
  id: z.string(),
  request: promptWorkflowRequestSchema,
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
  | { type: "progress"; stage: "writing" | "checking" }
  | { type: "text"; text: string };

type GeneratedPrompt = {
  text: string;
  usage?: unknown;
};

type RunPromptRequestOptions = {
  request: z.infer<typeof promptWorkflowRequestSchema>;
  runId: string;
  generate: () => Promise<GeneratedPrompt>;
  emit: (event: WorkflowEvent) => Promise<void>;
  now?: () => number;
  resolvedModelId?: string;
  runSource?: "production" | "eval";
};

export async function runPromptRequest({
  request,
  runId,
  generate,
  emit,
  now = Date.now,
  resolvedModelId = PROMPT_WORKFLOW_MODEL_ID,
  runSource = "production",
}: RunPromptRequestOptions): Promise<z.infer<typeof promptRunRecordSchema>> {
  await emit({ type: "run-id", runId });
  await emit({ type: "progress", stage: "writing" });

  const writingStartedAt = now();
  const generatedPrompt = await generate();
  const writingFinishedAt = now();

  await emit({ type: "progress", stage: "checking" });
  const checkingStartedAt = now();
  const passed = true;
  const checkingFinishedAt = now();

  if (!passed) throw new Error("Pass-through critic rejected the prompt");

  await emit({ type: "text", text: generatedPrompt.text });

  return {
    id: runId,
    request,
    finalPrompt: generatedPrompt.text,
    resolvedModelId,
    stageLatency: {
      writingMs: writingFinishedAt - writingStartedAt,
      checkingMs: checkingFinishedAt - checkingStartedAt,
    },
    stageTokenUsage:
      generatedPrompt.usage === undefined
        ? {}
        : { writing: generatedPrompt.usage },
    warnings: [],
    degradationFlags: [],
    runSource,
    createdAt: new Date(now()).toISOString(),
  };
}

const generatePrompt = createStep({
  id: "generate-prompt",
  inputSchema: promptWorkflowRequestSchema,
  outputSchema: promptRunRecordSchema,
  execute: async ({ inputData, runId, writer }) =>
    runPromptRequest({
      request: inputData,
      runId,
      generate: async () => {
        const result = await promptWriterAgent.generate(
          buildPromptWriterInput(inputData),
        );
        return { text: result.text, usage: result.usage };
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
        await writer.write({
          type: "text-delta",
          runId,
          from: "WORKFLOW",
          payload: { id: textPartId, text: event.text },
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
