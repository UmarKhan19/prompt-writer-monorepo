# Store Prompt Run Dataset for System Improvement

The backend will store full Prompt Workflow run data, including briefs, prompts, classifier guidance, critic judgments, revisions, warnings, and metrics. Metrics-only logs are not enough to improve prompt quality because the team needs to replay real runs against changed agent prompts and models; stored content should still have access and retention rules because anonymous prompt text can contain sensitive material.
