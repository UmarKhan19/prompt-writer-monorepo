import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { VersionHistory } from "./version-history";

test("shows how each prompt version was created", () => {
  const html = renderToStaticMarkup(
    createElement(VersionHistory, {
      versions: [
        {
          id: "version-1",
          runId: "run-1",
          finalPrompt: "First prompt",
          createdAt: 1,
        },
        {
          id: "version-2",
          runId: "run-2",
          finalPrompt: "Regenerated prompt",
          parentVersionId: "version-1",
          createdAt: 2,
        },
        {
          id: "version-3",
          runId: "run-3",
          finalPrompt: "Refined prompt",
          parentVersionId: "version-2",
          refinementInstruction: "Make it concise",
          createdAt: 3,
        },
      ],
      selectedVersion: null,
      onSelectVersion: () => {},
    }),
  );

  expect(html).toContain("v1 Generated");
  expect(html).toContain("v2 Regenerated from v1");
  expect(html).toContain("v3 Refined from v2");
});
