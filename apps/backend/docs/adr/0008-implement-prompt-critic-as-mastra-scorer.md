# Implement Prompt Critic as Mastra Scorer

The Prompt Critic will be implemented as a Mastra scorer instead of a normal agent. Mastra scorers provide the pass/fail score and reason needed for runtime quality gating, and the same scorer can later be reused with `runEvals` for Offline Evaluation against stored Prompt Run Records.
