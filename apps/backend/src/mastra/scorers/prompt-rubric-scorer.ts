import { createScorer } from "@mastra/core/evals";
import { z } from "zod";
import { PROMPT_WORKFLOW_MODEL_ID } from "../agents/prompt-writer-agent";

export const criticInputSchema = z.object({
  request: z.unknown(),
  classification: z.unknown().nullable(),
  finalPrompt: z.string(),
});

const rubricAnalysisSchema = z.object({
  passed: z.boolean(),
  reason: z.string().min(1),
});
const workflowEvalInputSchema = z
  .object({
    kind: z.enum(["generate", "regenerate", "refine"]),
    brief: z.string(),
  })
  .passthrough();
const rubricOutputSchema = criticInputSchema
  .pick({ finalPrompt: true })
  .extend({ classification: z.unknown().optional() });

export function buildPromptRubricPrompt(input: unknown, output: unknown) {
  const runtimeInput =
    typeof input === "object" && input !== null && "request" in input
      ? input
      : {
          request: input,
          classification:
            typeof output === "object" &&
            output !== null &&
            "classification" in output
              ? output.classification
              : null,
        };
  const finalPrompt =
    typeof output === "object" && output !== null && "finalPrompt" in output
      ? output.finalPrompt
      : output;

  return `Judge this final prompt.

Pass only if it:
- preserves the user's goal
- gives clear, actionable instructions
- uses a useful structure
- contains no writer meta-commentary

Request and classifier guidance:
${JSON.stringify(runtimeInput)}

Final prompt:
${String(finalPrompt)}`;
}

export const promptRubricScorer = createScorer({
  id: "prompt-rubric-scorer",
  name: "Prompt Rubric Scorer",
  description:
    "Checks whether a final prompt preserves the request, is clear, actionable, structured, and free of meta-commentary.",
  type: {
    input: z.union([
      criticInputSchema.omit({ finalPrompt: true }),
      workflowEvalInputSchema,
    ]),
    output: rubricOutputSchema,
  },
  judge: {
    model: PROMPT_WORKFLOW_MODEL_ID,
    jsonPromptInjection: true,
    instructions:
      "Judge the final prompt strictly against the user's request and private classifier guidance.",
  },
})
  .analyze({
    description: "Apply the Prompt Quality Gate.",
    outputSchema: rubricAnalysisSchema,
    createPrompt: ({ run }) => buildPromptRubricPrompt(run.input, run.output),
  })
  .generateScore(({ results }) => (results.analyzeStepResult.passed ? 1 : 0))
  .generateReason(({ results }) => results.analyzeStepResult.reason);
