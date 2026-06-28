# Use Structured Output for Workflow Steps

The Prompt Workflow will use structured output for classifier guidance, writer results, and scorer analysis. The Prompt Writer may return a typed object, but the user-facing Final Prompt remains natural markdown text; the endpoint extracts `finalPrompt` and streams only that text after the quality gate.
