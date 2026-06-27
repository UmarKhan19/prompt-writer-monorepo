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

The final prompt is instructions for a downstream model.
Judge whether following it would fulfill the user's request.
Do not expect the final prompt itself to be the requested artifact.
Fail direct answers and artifact-shaped templates, even when they contain placeholders.

Pass only if it:
- is addressed to a downstream model as instructions
- enables a downstream model to fulfill the user's goal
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
    "Checks whether a final prompt enables a downstream model to fulfill the request clearly and without meta-commentary.",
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
      "Judge whether the final prompt would enable a downstream model to fulfill the user's request using the private classifier guidance.",
  },
})
  .analyze({
    description: "Apply the Prompt Quality Gate.",
    outputSchema: rubricAnalysisSchema,
    createPrompt: ({ run }) => buildPromptRubricPrompt(run.input, run.output),
  })
  .generateScore(({ results }) => (results.analyzeStepResult.passed ? 1 : 0))
  .generateReason(({ results }) => results.analyzeStepResult.reason);
