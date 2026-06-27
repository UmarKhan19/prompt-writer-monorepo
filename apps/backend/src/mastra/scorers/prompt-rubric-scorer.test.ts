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

    expect(prompt).toContain(
      "The final prompt is instructions for a downstream model",
    );
    expect(prompt).toContain(
      "Do not expect the final prompt itself to be the requested artifact",
    );
    expect(prompt).toContain(
      "Fail direct answers and artifact-shaped templates",
    );
    expect(prompt).toContain('"brief":"Write a launch plan"');
    expect(prompt).toContain('"intent":"Create a launch plan"');
    expect(prompt).toContain("## Launch plan");
  });
});
