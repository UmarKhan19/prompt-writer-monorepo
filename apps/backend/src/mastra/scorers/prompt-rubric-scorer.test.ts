import { describe, expect, test } from "bun:test";
import { buildPromptRubricPrompt } from "./prompt-rubric-scorer";

describe("Prompt Rubric Scorer", () => {
  test("scores a whole workflow result with its request and final prompt", () => {
    const prompt = buildPromptRubricPrompt(
      { kind: "generate", brief: "Write a launch plan" },
      {
        classification: { intent: "Create a launch plan" },
        finalPrompt: "## Launch plan",
      },
    );

    expect(prompt).toContain('"brief":"Write a launch plan"');
    expect(prompt).toContain('"intent":"Create a launch plan"');
    expect(prompt).toContain("## Launch plan");
  });
});
