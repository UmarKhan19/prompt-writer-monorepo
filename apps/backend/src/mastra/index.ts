import { Mastra } from "@mastra/core/mastra";
import { PinoLogger } from "@mastra/loggers";
import { LibSQLStore } from "@mastra/libsql";
import { DuckDBStore } from "@mastra/duckdb";
import { MastraCompositeStore } from "@mastra/core/storage";
import {
  Observability,
  MastraStorageExporter,
  MastraPlatformExporter,
  SensitiveDataFilter,
} from "@mastra/observability";
import promptWriterAgent from "./agents/prompt-writer-agent";
import promptClassifierAgent from "./agents/prompt-classifier-agent";
import { promptRubricScorer } from "./scorers/prompt-rubric-scorer";
import { workflowRoute } from "@mastra/ai-sdk";
import {
  parsePromptWorkflowBody,
  promptWorkflow,
} from "./workflows/prompt-workflow";

export const mastra = new Mastra({
  server: {
    middleware: [
      {
        path: "/prompt-workflow",
        handler: async (c, next) => {
          try {
            parsePromptWorkflowBody(await c.req.raw.clone().json());
          } catch (error) {
            const message =
              error instanceof Error ? error.message : "Invalid request";
            return c.json({ error: message }, 400);
          }

          await next();
        },
      },
    ],
    apiRoutes: [
      workflowRoute({
        path: "/prompt-workflow",
        workflow: "prompt-workflow",
        version: "v6",
      }),
    ],
  },
  workflows: { promptWorkflow },
  agents: { promptWriterAgent, promptClassifierAgent },
  scorers: { promptRubricScorer },
  storage: new MastraCompositeStore({
    id: "composite-storage",
    default: new LibSQLStore({
      id: "mastra-storage",
      url: "file:./mastra.db",
    }),
    domains: {
      observability: await new DuckDBStore().getStore("observability"),
    },
  }),
  logger: new PinoLogger({
    name: "Mastra",
    level: "info",
  }),
  observability: new Observability({
    configs: {
      default: {
        serviceName: "mastra",
        exporters: [
          new MastraStorageExporter(), // Persists observability events to Mastra Storage
          new MastraPlatformExporter(), // Sends observability events to Mastra Platform (if MASTRA_PLATFORM_ACCESS_TOKEN is set)
        ],
        spanOutputProcessors: [
          new SensitiveDataFilter(), // Redacts sensitive data like passwords, tokens, keys
        ],
      },
    },
  }),
});
