# Explicit Prompt Workflow State

The Prompt Workflow will use explicit request state instead of hidden agent memory: a Generation Request carries the brief, and a Refinement Request carries the original brief, current prompt, and instruction. This makes retries, evaluations, and bug reports reproducible while keeping conversational history as a UI concern rather than backend decision state.
