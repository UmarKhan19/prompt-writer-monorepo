# Backend Agentic System

The backend agentic system turns user briefs into production-ready prompts. Its job is reliable prompt quality from a simple workflow, not autonomous multi-agent behavior.

## Language

**Production-Grade Prompt Workflow**:
A predictable, observable, quality-gated flow that turns a brief into a copy-paste-ready prompt. It may use one main agent as long as input contracts, output constraints, scoring, fallback behavior, and logs make the result reliable.
_Avoid_: Autonomous multi-agent system, agent swarm

**Prompt Result**:
The backend's structured internal result for a generation, containing the final prompt plus quality notes or warnings. The product exposes the final prompt to users while keeping diagnostics available for observability and improvement.
_Avoid_: Raw assistant message, debug blob

**Final Prompt**:
The only user-facing output of the Prompt Workflow: a clean, copy-paste-ready prompt with no diagnostics, critique notes, or meta-commentary.
_Avoid_: Quality report, debug output

**Generation Request**:
A request to create a new Final Prompt from one user brief. It contains the kind `generate` and the brief text, without requiring the user to choose modes or prompt categories.
_Avoid_: Prompt mode config, persona picker

**Regeneration Request**:
A backend-visible request to create another Final Prompt from the same brief as an existing prompt version. It executes like generation but is stored distinctly in the Prompt Run Record for analysis.
_Avoid_: Frontend-only regenerate, retry same run, mutate existing version

**Prompt Workflow Endpoint**:
The explicit backend API endpoint for generation and refinement requests. It replaces generic chat semantics with the product's Prompt Workflow contract.
_Avoid_: Chat endpoint, compatibility wrapper

**Service-to-Service Prompt Workflow Call**:
The web server's call to the backend Prompt Workflow Endpoint, optionally using `MASTRA_SERVICE_API_KEY` when configured. Wave 1 does not add public user auth or admin endpoints.
_Avoid_: Public unauthenticated admin API, premature auth system

**Workflow Progress Event**:
A lightweight streamed status signal from the Prompt Workflow, such as classifying, writing, checking, or revising. Progress events give the UI immediate feedback without exposing draft prompts or critic diagnostics.
_Avoid_: Debug event, visible chain of thought

**Gated Prompt Stream**:
The streaming behavior where progress events are sent immediately, but Final Prompt text is streamed only after the Prompt Critic has passed the draft or the Single Revision Limit has been reached.
_Avoid_: Streaming rejected draft, live critique transcript

**AI SDK Workflow Stream**:
The stream protocol for the Prompt Workflow Endpoint, using Mastra's AI SDK-compatible workflow streaming with AI SDK v6 UI message parts. It carries transient progress data parts and final prompt text without requiring a custom SSE parser.
_Avoid_: Plain custom SSE, chat-only stream contract

**Transient Progress Part**:
An AI SDK `data-*` stream part used for Workflow Progress Events that updates the UI without becoming saved prompt history. Durable stage data belongs in the backend Prompt Run Record.
_Avoid_: Saved progress message, fake assistant text

**Internal Prompt Classification**:
The workflow's private inference about what kind of prompt the user needs, used only to shape the writer instructions. It is not a user-facing mode, API requirement, or stable product taxonomy.
_Avoid_: Prompt mode picker, public prompt category

**Prompt Classifier**:
An agent that reads the user's brief and returns internal guidance for the Prompt Workflow, such as intent, likely output shape, missing context, and writing priorities. It does not write the Final Prompt and does not expose a user-facing prompt type.
_Avoid_: Mode router, category picker

**Always-Proceed Classification**:
The rule that missing context from the Prompt Classifier is recorded as internal guidance instead of blocking the user with clarifying questions. The workflow should make reasonable assumptions and produce a Final Prompt.
_Avoid_: Pre-generation interview, required clarifying question

**Workflow Degradation**:
The fallback behavior when a non-writer step fails: classifier failure falls back to writing from the brief, and critic failure returns the writer draft with an internal warning. Writer failure fails the request because there is no Final Prompt to show.
_Avoid_: Fail closed for every model error, silent quality skip

**Shared Wave 1 Model**:
The initial model configuration used by the Prompt Classifier, Prompt Writer, and Prompt Rubric Scorer. Models may split later when Prompt Run Records show a reason to optimize quality, latency, or cost.
_Avoid_: Premature model routing, per-step model tuning

**Prompt Workflow Model Config**:
The environment-controlled model ID for Wave 1 prompt workflow steps, with a code default for local development. Each Prompt Run Record stores the resolved model ID used for the run.
_Avoid_: Hardcoded-only model, unstored model choice

**Prompt Run Dataset**:
The stored history of Prompt Workflow runs used to improve the system. It includes briefs, generated prompts, classifier guidance, critic judgments, revisions, warnings, and run metrics so past runs can be analyzed or replayed against new agent prompts and models.
_Avoid_: Metrics-only logs, anonymous means harmless

**Prompt Run Record**:
One stored Prompt Workflow execution, including the request, classification, first draft, optional revised draft, critique, final prompt, resolved model IDs, stage latencies, token usage, degradation flags, and creation time.
_Avoid_: Analytics event, final-output-only row

**Run Source**:
The origin of a Prompt Run Record, either production usage or Offline Evaluation. Eval runs may be stored, but they must be distinguishable from real user behavior.
_Avoid_: Mixed eval and production records, unstamped run origin

**Stage Latency Metrics**:
Per-stage timing stored in a Prompt Run Record for classify, write, critique, optional revise, and store. These metrics explain workflow latency without requiring separate observability tooling.
_Avoid_: Single total duration only, frontend-only timing

**Stage Token Usage**:
Best-effort raw token usage captured per model-backed stage when Mastra exposes it. The workflow stores provider/Mastra usage objects as-is instead of normalizing token schemas in Wave 1.
_Avoid_: Perfect token accounting, provider-specific normalization

**Offline Replay**:
A separate development or evaluation flow that re-runs stored Prompt Run Records against changed prompts, models, or critic criteria. It is not part of the production Prompt Workflow request path.
_Avoid_: Production experiment, per-request benchmark

**Offline Evaluation**:
A separate evaluation flow that uses Mastra `runEvals` against the Prompt Workflow and stored Prompt Run Records. It compares prompts, models, scorers, and workflow changes outside the production request path.
_Avoid_: Runtime benchmark, production replay

**Real Workflow Evaluation**:
An Offline Evaluation run that exercises the real Prompt Workflow, real model, and registered Prompt Rubric Scorer through Mastra eval tooling. It is distinct from deterministic unit tests and is the quality check for Wave 1.
_Avoid_: Mock-only eval, fake scorer result

**Seed Evaluation Dataset**:
A small checked-in set of representative briefs used by Real Workflow Evaluation. Wave 1 starts with about five examples so quality checks are repeatable without building a full evaluation platform.
_Avoid_: Ad hoc manual prompts, giant benchmark

**Prompt Workflow Eval Runner**:
The backend script that runs Mastra `runEvals` against the Prompt Workflow using the Seed Evaluation Dataset and registered Prompt Rubric Scorer. It lives with the backend Mastra code and is run through the backend package script.
_Avoid_: One-off notebook, frontend eval script

**Run Record Inspection**:
Manual inspection of stored Prompt Run Records through local database or export scripts. Wave 1 does not include a production endpoint or UI for browsing run records.
_Avoid_: Admin dashboard, run browser endpoint

**End-to-End Prompt Workflow Integration**:
The rule that backend Prompt Workflow changes are complete only when the web app uses the new endpoint and reflects its progress and final output behavior. Backend-only compatibility is not considered done.
_Avoid_: Half-integrated backend change, stale chat UI

**Product-Native Prompt Version**:
A frontend prompt history entry containing a run ID, final prompt text, optional refinement instruction, and creation time. The web app should store prompt versions directly instead of treating AI SDK chat messages as the product model.
_Avoid_: Assistant message as version, chat-shaped session state

**Prompt Version Parentage**:
The frontend-owned lineage between Product-Native Prompt Versions. Regeneration and refinement versions both record the version they came from using `parentVersionId`, while the first generated version has no parent.
_Avoid_: Backend-owned version graph, parent only for refinement

**Source Version ID**:
The frontend version ID sent with regeneration and refinement requests to identify which Product-Native Prompt Version the user acted on. The backend stores it in the Prompt Run Record for analysis but does not become the owner of the version graph.
_Avoid_: Backend version ownership, anonymous follow-up

**Source Prompt Snapshot**:
The prompt text from the Product-Native Prompt Version that a regeneration or refinement request acts on. It is sent with the request so the Prompt Run Record remains self-contained even though version history is frontend-owned, and is rejected above 40,000 characters.
_Avoid_: Looking up frontend-only history, ID without content

**Brief**:
The user's original plain-language request for a prompt. It is user-entered input and should have a hard length limit before the Prompt Workflow runs.
_Avoid_: Generated prompt, refinement instruction

**Request Validation**:
The Prompt Workflow Endpoint's trust-boundary checks before agent execution. It rejects missing required fields and Brief values over 8,000 characters, while controlled refinement instructions only need to be present.
_Avoid_: Running agents on invalid input, arbitrary instruction length cap

**Pre-Stream Validation Failure**:
A request validation error returned as a normal HTTP 400 before the Prompt Workflow stream starts. It does not create a run, emit progress, or produce a Prompt Run Record.
_Avoid_: Validation progress event, workflow error run

**Run ID Data Part**:
A transient AI SDK stream data part sent near the start of the Prompt Workflow Endpoint response so the web app can attach the backend run ID to the Product-Native Prompt Version it creates.
_Avoid_: Waiting until stream end for run identity, frontend-generated run ID

**Session Reset Migration**:
The decision to discard existing local prototype session history when moving from chat-shaped state to Product-Native Prompt Versions. The app is not deployed and has no users, so backward-compatible migration is unnecessary.
_Avoid_: Local storage migration, compatibility shim

**User-Facing Progress Label**:
A short UI label derived from Workflow Progress Events, such as understanding the brief, writing the prompt, checking quality, or improving the draft. It communicates progress without exposing critic notes or internal diagnostics.
_Avoid_: Execution trace, debug timeline

**Local Prompt Run Storage**:
The first storage layer for Prompt Run Records, using the backend's existing local storage setup rather than adding external database infrastructure. It must keep records queryable and exportable so the storage backend can change later.
_Avoid_: Production data warehouse, metrics-only telemetry

**Refinement Request**:
A request to revise an existing prompt using the original brief, the latest prompt, and one explicit refinement instruction. It should not depend on hidden chat memory to understand what is being changed.
_Avoid_: Follow-up chat message, memory-only refinement

**Refined Prompt Version**:
A Product-Native Prompt Version created by a Refinement Request. It appends to history instead of replacing the previous version, so users can compare or return to earlier prompts.
_Avoid_: In-place prompt edit, overwritten version

**Prompt Quality Gate**:
A lightweight pass/fail check that verifies a generated prompt preserves the user's goal, has clear structure, is actionable, and contains no meta-commentary. A failed prompt may be revised once before the best result is returned with an internal warning.
_Avoid_: Eval platform, benchmark suite

**Prompt Rubric Scorer**:
A Mastra scorer that judges a draft prompt against the Prompt Quality Gate and returns a score plus reason. The Prompt Workflow uses it for runtime gating, and Offline Evaluation can reuse it for batch comparison.
_Avoid_: Regex scorer, separate critic agent

**Registered Scorer**:
A scorer included in the Mastra instance's `scorers` registry so Mastra tooling, observability, and future eval flows can discover it. The Prompt Rubric Scorer should be registered from Wave 1, not only imported privately by the workflow.
_Avoid_: Private-only scorer, hidden eval logic

**Structured Internal Output**:
Typed machine-readable output used for workflow steps such as Prompt Classifier guidance, Prompt Writer results, and Prompt Rubric Scorer analysis. The Prompt Writer may return a structured object as long as the user-facing Final Prompt remains natural markdown text.
_Avoid_: Raw untyped step output, JSON shown to user

**Structured Writer Result**:
The Prompt Writer's typed output object, containing at least `finalPrompt` and optionally writer notes for storage or critique. The endpoint extracts `finalPrompt` and streams only that markdown text to the user.
_Avoid_: Plain raw assistant message, JSON prompt shown to user

**Writer Notes**:
Internal notes from the Prompt Writer, such as assumptions made and omitted context. Writer Notes are stored in the Prompt Run Record for analysis but are not shown in the user-facing prompt stream.
_Avoid_: User-facing explanation, post-prompt commentary

**Critic Input**:
The material the Prompt Rubric Scorer uses to judge a draft: the user request, classifier guidance, and `finalPrompt`. Writer Notes are excluded so the critic judges the artifact the user will receive.
_Avoid_: Judging writer rationale, scoring hidden notes

**Prompt Workflow**:
The explicit backend flow that normalizes a request, drafts a prompt, checks quality, optionally revises once, and returns a Prompt Result. It is the production boundary around the writer agent.
_Avoid_: One long agent instruction, hidden chat loop

**Prompt Critic**:
The runtime quality gate for a drafted prompt, implemented as a Prompt Rubric Scorer rather than a normal agent. It returns pass/fail judgment, concise feedback, and warnings for the Prompt Workflow; it does not rewrite the prompt itself.
_Avoid_: Regex scorer, second writer, normal critic agent

**Single Revision Limit**:
The rule that a failed draft may be revised once after Prompt Critic feedback, then the workflow must return the best available Prompt Result. It prevents quality checks from becoming unbounded loops.
_Avoid_: Retry loop, keep improving until perfect
