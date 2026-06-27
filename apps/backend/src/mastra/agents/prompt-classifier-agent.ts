import { Agent } from "@mastra/core/agent";
import { z } from "zod";
import { PROMPT_WORKFLOW_MODEL_ID } from "./prompt-writer-agent";

export const promptClassificationSchema = z.object({
  intent: z.string().min(1),
  outputShape: z.string().min(1),
  missingContext: z.array(z.string()),
  writingPriorities: z.array(z.string()),
});

const promptClassifierAgent = new Agent({
  id: "prompt-classifier-agent",
  name: "Prompt Classifier Agent",
  description: "Produces private writing guidance from a prompt brief.",
  instructions: `Analyze the request for a prompt writer.

Return internal guidance only:
- intent: the user's underlying goal
- outputShape: the likely structure of the desired AI output
- missingContext: useful details the user did not supply
- writingPriorities: the most important qualities the final prompt needs

Missing context never blocks the workflow. Record it and let the writer make reasonable assumptions.
Do not invent a public category or ask the user questions.`,
  model: PROMPT_WORKFLOW_MODEL_ID,
});

export default promptClassifierAgent;
