export const GENERATE_PREFIX =
  "Turn this into a detailed, structured AI prompt:\n\n";

export const EXAMPLE_BRIEFS = [
  "React form with Zod validation and accessible error messages",
  "Code review agent that checks security and performance",
  "Customer support bot for a SaaS billing product",
  "Research assistant that summarizes papers with citations",
] as const;

export const REFINE_SUGGESTIONS = [
  "Make it shorter",
  "Add concrete examples",
  "Add a JSON output schema",
  "Target Claude-style system prompts",
  "Make it more strict about constraints",
] as const;