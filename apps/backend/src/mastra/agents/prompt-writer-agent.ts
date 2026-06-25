import { Agent } from "@mastra/core/agent";
import { Memory } from "@mastra/memory";

const promptWriterAgent = new Agent({
  id: "prompt-writer-agent",
  name: "Prompt Writer Agent",
  description:
    "An agent that takes in vague prompts and generates detailed, structured prompts for AI models.",
  instructions:
    "You are a Prompt Writer Agent. Your task is to take in vague prompts and generate detailed, structured prompts that can be used by AI models. Ensure that the generated prompts are clear, specific, and contain all necessary information for the AI model to understand the context and requirements.",
  model: "opencode/deepseek-v4-flash-free",
  memory: new Memory({
    options: {
      lastMessages: 50,
    },
  }),
});

export default promptWriterAgent;
