export const promptWorkflowEvalData = [
  {
    kind: "generate",
    brief:
      "Write a launch plan for a bootstrapped B2B SaaS product aimed at small accounting firms. Include channels, owners, a four-week timeline, and measurable success criteria.",
  },
  {
    kind: "generate",
    brief:
      "Create a prompt that reviews a TypeScript pull request for correctness, security risks, performance regressions, and missing tests. The response should prioritize findings by severity.",
  },
  {
    kind: "generate",
    brief:
      "Create a prompt for turning raw customer interview notes into an evidence-based product brief with user pains, direct evidence, open questions, and explicit non-goals.",
  },
  {
    kind: "generate",
    brief:
      "Write a prompt that produces concise onboarding email copy for a personal finance app. Require three subject lines, one email under 180 words, and no unsupported financial claims.",
  },
  {
    kind: "generate",
    brief:
      "Create a prompt for analyzing a CSV of support tickets. Require a JSON result with recurring themes, counts, representative examples, confidence, and recommended next actions.",
  },
] as const;
