# Track Regeneration as Backend Request Kind

Regeneration will be sent to the backend as its own request kind even though it executes like generation. The distinction matters for Prompt Run Records because a fresh generation and a user-requested alternate version mean different things during later analysis.
