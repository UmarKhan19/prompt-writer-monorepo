# Stream Progress But Gate Final Prompt

The Prompt Workflow Endpoint will stream progress events immediately, but stream Final Prompt text only after the quality gate has completed. This keeps the UI responsive without showing draft text that the Prompt Critic may reject or revise.
