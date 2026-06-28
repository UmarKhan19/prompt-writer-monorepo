# Use AI SDK-Compatible Workflow Stream

The Prompt Workflow Endpoint will use Mastra's AI SDK-compatible workflow streaming with AI SDK v6 UI message parts instead of plain custom SSE. Mastra provides `workflowRoute` and `handleWorkflowStream` for workflow streams, and AI SDK UI supports custom `data-*` parts for progress plus text parts for streamed output, so the frontend can keep AI SDK stream handling without preserving chat semantics.
