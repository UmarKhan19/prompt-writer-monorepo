import { runEvals } from "@mastra/core/evals";
import { RequestContext } from "@mastra/core/request-context";
import { mastra } from "../index";
import { promptWorkflowEvalData } from "./prompt-workflow-eval-data";

type ScorerResult = { score: number; reason?: string };

export function formatPromptEvalResult(brief: string, result: ScorerResult) {
  return `${result.score === 1 ? "PASS" : "FAIL"} ${brief}\n  ${result.reason ?? "No scorer reason returned."}`;
}

export async function runPromptWorkflowEval() {
  const workflow = mastra.getWorkflow("promptWorkflow");
  const scorer = mastra.getScorer("promptRubricScorer");
  let failures = 0;

  const result = await runEvals({
    target: workflow,
    data: promptWorkflowEvalData.map((input) => ({
      input,
      requestContext: new RequestContext([["runSource", "eval"]]),
    })),
    scorers: { workflow: [scorer] },
    onItemComplete: ({ item, scorerResults }) => {
      const score = scorerResults.workflow?.[scorer.id] as
        | ScorerResult
        | undefined;

      if (!score) throw new Error("Prompt Rubric Scorer returned no result");
      if (score.score !== 1) failures += 1;
      console.log(formatPromptEvalResult(item.input.brief, score));
    },
  });

  const average = result.scores.workflow?.[scorer.id] ?? 0;
  console.log(
    `\n${result.summary.totalItems - failures}/${result.summary.totalItems} passed (average ${average.toFixed(2)})`,
  );

  if (failures > 0) process.exitCode = 1;
}

if (import.meta.main) {
  await runPromptWorkflowEval();
  process.exit(process.exitCode ?? 0);
}
