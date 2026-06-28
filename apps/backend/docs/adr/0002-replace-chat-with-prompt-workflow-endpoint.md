# Replace Chat With Prompt Workflow Endpoint

The backend will expose a dedicated `/prompt-workflow` endpoint instead of keeping `/chat` as a compatibility wrapper. The product is a prompt workflow, not a general chat surface, so the API should accept explicit Generation Request and Refinement Request payloads from the start rather than preserving hidden chat semantics.
