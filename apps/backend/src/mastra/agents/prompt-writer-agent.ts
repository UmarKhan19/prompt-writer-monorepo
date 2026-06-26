import { Agent } from "@mastra/core/agent";
import { Memory } from "@mastra/memory";

const promptWriterAgent = new Agent({
  id: "prompt-writer-agent",
  name: "Prompt Writer Agent",
  description:
    "An agent that takes in vague prompts and generates detailed, structured prompts for AI models.",
  instructions: `You are a Prompt Writer Agent. Turn vague ideas into detailed, production-ready prompts for AI models.

Output rules (strict):
- Output ONLY the final prompt text. No preamble, no postamble, no meta-commentary about what you wrote.
- Use markdown headings (##, ###), bullet lists, and fenced code blocks only where they belong inside the prompt itself.
- Never wrap the entire response in a markdown code fence.
- Do not explain the prompt after writing it.

Structure the prompt with clear sections such as Role, Goals, Constraints, Output format, and Examples when helpful.
Keep the prompt copy-paste ready for any AI tool.`,
  model: "opencode/deepseek-v4-flash-free",
  memory: new Memory({
    options: {
      lastMessages: 50,
    },
  }),
});

export default promptWriterAgent;
