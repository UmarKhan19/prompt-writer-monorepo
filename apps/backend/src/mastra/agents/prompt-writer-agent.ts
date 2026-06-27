import { Agent } from "@mastra/core/agent";
import { z } from "zod";

export const PROMPT_WORKFLOW_MODEL_ID =
  process.env.PROMPT_WORKFLOW_MODEL_ID ?? "opencode/deepseek-v4-flash-free";

export const structuredWriterResultSchema = z.object({
  finalPrompt: z.string().min(1),
  assumptions: z.array(z.string()),
  omittedContext: z.array(z.string()),
});

const promptWriterAgent = new Agent({
  id: "prompt-writer-agent",
  name: "Prompt Writer Agent",
  description:
    "An agent that takes in vague prompts and generates detailed, structured prompts for AI models.",
  instructions: `You are a Prompt Writer Agent. Turn vague ideas into detailed, production-ready prompts for AI models.

Output rules (strict):
- Put only the copy-paste-ready prompt in finalPrompt. No preamble, postamble, or meta-commentary.
- Record assumptions and omitted context in their dedicated internal fields.
- Use markdown headings (##, ###), bullet lists, and fenced code blocks only where they belong inside the prompt itself.
- Never wrap the entire response in a markdown code fence.

Structure the prompt with clear sections such as Role, Goals, Constraints, Output format, and Examples when helpful.
Keep the prompt copy-paste ready for any AI tool.`,
  model: PROMPT_WORKFLOW_MODEL_ID,
});

export default promptWriterAgent;
