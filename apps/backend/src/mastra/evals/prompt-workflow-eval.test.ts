import { describe, expect, test } from "bun:test";
import { formatPromptEvalResult } from "./prompt-workflow-eval";

describe("Prompt Workflow eval output", () => {
  test("prints pass/fail quality and the scorer reason", () => {
    expect(
      formatPromptEvalResult("Write a launch plan", {
        score: 1,
        reason: "Clear and actionable.",
      }),
    ).toBe("PASS Write a launch plan\n  Clear and actionable.");

    expect(
      formatPromptEvalResult("Write onboarding copy", {
        score: 0,
        reason: "Missing output constraints.",
      }),
    ).toBe("FAIL Write onboarding copy\n  Missing output constraints.");
  });
});
