import { createStep, createWorkflow } from "@mastra/core/workflows";
import { z } from "zod";
import promptWriterAgent, {
  PROMPT_WORKFLOW_MODEL_ID,
} from "../agents/prompt-writer-agent";

export const generationRequestSchema = z.object({
  kind: z.literal("generate"),
  brief: z
    .string()
    .trim()
    .min(1, "Brief is required")
    .max(8_000, "Brief must contain at most 8000 characters"),
});

const promptWorkflowBodySchema = z.object({
  inputData: generationRequestSchema,
});

export function parsePromptWorkflowBody(body: unknown) {
  return promptWorkflowBodySchema.parse(body);
}

const stageLatencySchema = z.object({
  writingMs: z.number(),
  checkingMs: z.number(),
});

export const promptRunRecordSchema = z.object({
  id: z.string(),
  brief: z.string(),
  finalPrompt: z.string(),
  resolvedModelId: z.string(),
  stageLatency: stageLatencySchema,
  runSource: z.literal("production"),
  createdAt: z.string(),
});

type WorkflowEvent =
  | { type: "run-id"; runId: string }
  | { type: "progress"; stage: "writing" | "checking" }
  | { type: "text"; text: string };

type RunGenerationOptions = {
  brief: string;
  runId: string;
  generate: () => Promise<string>;
  emit: (event: WorkflowEvent) => Promise<void>;
  now?: () => number;
  resolvedModelId?: string;
};

export async function runGeneration({
  brief,
  runId,
  generate,
  emit,
  now = Date.now,
  resolvedModelId = PROMPT_WORKFLOW_MODEL_ID,
}: RunGenerationOptions): Promise<z.infer<typeof promptRunRecordSchema>> {
  await emit({ type: "run-id", runId });
  await emit({ type: "progress", stage: "writing" });

  const writingStartedAt = now();
  const finalPrompt = await generate();
  const writingFinishedAt = now();

  await emit({ type: "progress", stage: "checking" });
  const checkingStartedAt = now();
  const passed = true;
  const checkingFinishedAt = now();

  if (!passed) throw new Error("Pass-through critic rejected the prompt");

  await emit({ type: "text", text: finalPrompt });

  return {
    id: runId,
    brief,
    finalPrompt,
    resolvedModelId,
    stageLatency: {
      writingMs: writingFinishedAt - writingStartedAt,
      checkingMs: checkingFinishedAt - checkingStartedAt,
    },
    runSource: "production",
    createdAt: new Date(now()).toISOString(),
  };
}

const generatePrompt = createStep({
  id: "generate-prompt",
  inputSchema: generationRequestSchema,
  outputSchema: promptRunRecordSchema,
  execute: async ({ inputData, runId, writer }) =>
    runGeneration({
      brief: inputData.brief,
      runId,
      generate: async () => {
        const result = await promptWriterAgent.generate(inputData.brief);
        return result.text;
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
  inputSchema: generationRequestSchema,
  outputSchema: promptRunRecordSchema,
})
  .then(generatePrompt)
  .commit();
