# S&AI Project Video Walkthrough Script

**Student Name**: Manas Santosh Dalavi  
**URN / Enrollment Number**: `e26b07f0681`  
**GitHub Username**: `mesmaio`  
**Target Repository**: `S-AI-Projects/ai-agents-for-beginners` (Forked from `microsoft/ai-agents-for-beginners`)  
**Target Video Duration**: 17 minutes 30 seconds (Maximum allowed: 20 minutes)  

---

## Recording Checklist Before You Hit Record
1. **Camera**: Make sure your face is clearly visible at the start. You can keep a small webcam picture-in-picture window on top of your browser during screen sharing.
2. **Browser Tabs Prepared**: In your browser, stay signed in to GitHub as `mesmaio`. Pre-open the **"Files changed"** tab for all 10 pull requests:
   - PR #71: `https://github.com/S-AI-Projects/ai-agents-for-beginners/pull/71/files`
   - PR #72: `https://github.com/S-AI-Projects/ai-agents-for-beginners/pull/72/files`
   - PR #73: `https://github.com/S-AI-Projects/ai-agents-for-beginners/pull/73/files`
   - PR #84: `https://github.com/S-AI-Projects/ai-agents-for-beginners/pull/84/files`
   - PR #85: `https://github.com/S-AI-Projects/ai-agents-for-beginners/pull/85/files`
   - PR #86: `https://github.com/S-AI-Projects/ai-agents-for-beginners/pull/86/files`
   - PR #87: `https://github.com/S-AI-Projects/ai-agents-for-beginners/pull/87/files`
   - PR #88: `https://github.com/S-AI-Projects/ai-agents-for-beginners/pull/88/files`
   - PR #89: `https://github.com/S-AI-Projects/ai-agents-for-beginners/pull/89/files`
   - PR #90: `https://github.com/S-AI-Projects/ai-agents-for-beginners/pull/90/files`
3. **Voice**: Speak naturally in your own voice. Do not rush; the script is timed for a calm 130–140 words per minute.
4. **Grading Rule Reminder**:
   - Part 1 (~20s): State task ID, explain in your own words what was missing/wrong and why it mattered. Do *not* read the issue title.
   - Part 2 (~1m 25s): Switch to your PR's "Files changed" tab, point to the code diffs, explain what changed, the impact, and how you verified it.

---

## Timed Spoken Script

### Opening (0:00 – 0:25) — 25 Seconds
> **[CAMERA: FULL FACE ON CAMERA]**
>
> "Hello everyone. My name is Manas Santosh Dalavi, enrollment number e26b07f0681, GitHub username `mesmaio`. Today I am presenting my walkthrough for all ten assigned coursework tasks on the repository `S-AI-Projects/ai-agents-for-beginners`. 
>
> In this video, I will cover each task from R17-T021 to R17-T030 in exact sequence, explaining the problem, the architectural rationale, and walking through the verified code diffs on each pull request. Let's begin with Task 1."

---

### Task 1: R17-T021 — Browser-Action Guard Concept Example (0:25 – 2:05) — 1m 40s
> **[CAMERA: SWITCH TO SCREEN SHARE — BROWSER ON PR #71 "FILES CHANGED" TAB]**
>
> **Part 1: Explain the Task (~20s)**  
> "Task ID: **R17-T021**. In Lesson 15 on Browser Use, autonomous computer-use agents execute web interactions such as clicking links, navigating URLs, and typing into forms. The problem was that without an active execution guardrail, an agent could autonomously navigate to dangerous administrative endpoints, leak session data to untrusted third-party domains, or get stuck in runaway click loops exhausting rate limits. For someone building or deploying browser agents, this creates serious security and financial hazards."
>
> **Part 2: Show Your Change (~1m 20s)**  
> *(Point cursor at `15-browser-use/applied-labs/r17-t021/example.py`)*  
> "Looking at the Files changed tab of Pull Request number 71:
>
> In `example.py`, I implemented a deterministic `BrowserActionGuard` featuring three core protections:
> First, an `AllowedDomainPolicy` that enforces strict domain allowlisting. It permits valid internal domains like `internal.portal.local` while immediately rejecting unauthorized external origins.
> Second, a dangerous pattern interceptor that scans URLs and actions for destructive substrings—such as `/delete`, `/purge`, or `/reset`—and raises a `DangerousActionError` before the browser executes the step.
> Third, an action budget counter that caps execution to at most 5 actions, raising a `BudgetExceededError` if an agent loops uncontrollably.
>
> *(Scroll to `test_example.py`)*  
> In `test_example.py`, I created seven automated unit tests validating valid navigation, off-domain blocking, destructive path rejection, budget exhaustion, and state invariants.
>
> *(Scroll to `15-browser-use/README.md`)*  
> I linked this applied lab in the lesson README with exact local reproduction commands and an explicit simulation disclaimer noting that this runs entirely offline using Python standard library without requiring live headless browser engines.
>
> I verified this change by executing `python3 -m unittest` with 7 passing tests, and confirmed that a deliberate failing assertion correctly exits with a non-zero code."

---

### Task 2: R17-T022 — Typed Tool Dispatch Boundary Cases (2:05 – 3:45) — 1m 40s
> **[CAMERA: SWITCH TO BROWSER ON PR #72 "FILES CHANGED" TAB]**
>
> **Part 1: Explain the Task (~20s)**  
> "Task ID: **R17-T022**. In Lesson 4 on Tool Use, agents invoke external functions by generating JSON tool arguments. The problem was that LLMs frequently output type mismatches—such as passing string numbers like `'42'` where an integer is expected, omitting mandatory parameters, or hallucinating unrecognised tool names. Without strict schema validation at the dispatch layer, these malformed calls crash the agent process with unhandled Python exceptions."
>
> **Part 2: Show Your Change (~1m 20s)**  
> *(Point cursor at `04-tool-use/applied-labs/r17-t022/example.py`)*  
> "On Pull Request number 72's Files changed tab:
>
> In `example.py`, I introduced a typed tool dispatch engine centered around `TypedToolDispatcher` and strongly-typed dataclass schemas.
> Here, every registered tool defines an explicit parameter schema—such as `CalculateMetricsArgs` expecting float values. The dispatcher performs pre-execution type coercion, validation, and missing-key checks before any underlying function is called.
> If an input is malformed, instead of crashing, it raises an explicit, structured `ToolValidationError` describing exactly which field failed and why. Unregistered tools raise `UnknownToolError`.
>
> *(Scroll to `test_example.py`)*  
> In `test_example.py`, I authored eight unit tests covering valid invocations, automatic type coercion of string numerals, missing field rejections, unknown tool dispatching, and boundary inputs such as empty payloads or null values.
>
> *(Scroll to `04-tool-use/README.md`)*  
> I updated `04-tool-use/README.md` to document the typed dispatch pattern and provide exact invocation instructions.
>
> Verification was performed via our automated verification script and unit tests: all 8 tests passed, and our deliberate wrong-result check confirmed that asserting an invalid type succeeds properly fails the test runner."

---

### Task 3: R17-T023 — Prompt-Template Escaping: Comparing Approaches (3:45 – 5:25) — 1m 40s
> **[CAMERA: SWITCH TO BROWSER ON PR #73 "FILES CHANGED" TAB]**
>
> **Part 1: Explain the Task (~20s)**  
> "Task ID: **R17-T023**. In Lesson 12 on Context Engineering, user-supplied data is interpolated into prompt templates. The problem was that naive string interpolation—like Python's `str.format()` or f-strings—is vulnerable to delimiter collision, template injection, and prompt hijacking. If user input contains curly braces or injection tokens, the prompt either crashes or allows untrusted input to override system instructions. Developers needed a clear comparison of mitigation strategies."
>
> **Part 2: Show Your Change (~1m 20s)**  
> *(Point cursor at `12-context-engineering/applied-labs/r17-t023/example.py`)*  
> "In Pull Request number 73's Files changed tab:
>
> In `example.py`, I created an experimental comparison between two distinct sanitization approaches:
> Approach A implements Delimiter Escaping and Regex Sanitization. It doubles curly braces and filters dangerous control sequences while preserving raw text readability.
> Approach B implements Structured JSON Encapsulation. It serializes user variables into a strict JSON envelope separated from system instructions, creating an unambiguous boundary between instructions and untrusted data.
>
> The module provides a comparison matrix measuring escaping fidelity, sanitization overhead, and injection resistance across both approaches.
>
> *(Scroll to `test_example.py`)*  
> In `test_example.py`, 8 unit tests verify that template injection attempts—such as curly brace injections and system prompt override attempts—are neutralised by both strategies.
>
> *(Scroll to `12-context-engineering/README.md`)*  
> I cross-linked the applied lab in the lesson README, providing learners with clear guidance on when to choose delimiter escaping versus structured JSON encapsulation.
>
> All tests passed locally, and verification confirmed that deliberate assertion mismatches trigger nonzero exit codes."

---

### Task 4: R17-T024 — Agent-Component Routing Invariants and State Trace (5:25 – 7:05) — 1m 40s
> **[CAMERA: SWITCH TO BROWSER ON PR #84 "FILES CHANGED" TAB]**
>
> **Part 1: Explain the Task (~20s)**  
> "Task ID: **R17-T024**. In Lesson 2 on Agentic Frameworks, multi-agent systems coordinate by routing tasks across specialized components—such as a Planner, a Worker, and a Critic. The problem was that without strict routing invariants and recorded state transitions, cyclic component routing causes infinite loops, dropped task states, and deadlocks that are impossible to diagnose in production."
>
> **Part 2: Show Your Change (~1m 20s)**  
> *(Point cursor at `02-explore-agentic-frameworks/applied-labs/r17-t024/example.py`)*  
> "Looking at Pull Request number 84 on the Files changed tab:
>
> In `example.py`, I constructed a deterministic component router called `AgentRouter`.
> It models three specialized components: `Planner`, `Worker`, and `Critic`.
> The router enforces two critical invariants:
> First, a maximum step budget to prevent infinite routing ping-pongs between components.
> Second, an auditable state transition trace where every transition records the source component, target component, task payload, timestamp, and routing justification in a `TransitionRecord`.
> If a component attempts an invalid transition or exceeds the step ceiling, a `RoutingViolationError` or `BudgetExceededError` is triggered.
>
> *(Scroll to `test_example.py`)*  
> In `test_example.py`, 7 unit tests validate normal multi-component routing cycles, state invariant preservation, cycle termination, and rejection of unauthorized routing hops.
>
> *(Scroll to `02-explore-agentic-frameworks/README.md`)*  
> I added an applied lab section in `README.md` detailing the routing contract and execution instructions.
>
> The automated suite passed with 7/7 tests, and deliberate failure checks verified our failure gate."

---

### Task 5: R17-T025 — Browser-Action Guard Offline Service Adapter (7:05 – 8:45) — 1m 40s
> **[CAMERA: SWITCH TO BROWSER ON PR #85 "FILES CHANGED" TAB]**
>
> **Part 1: Explain the Task (~20s)**  
> "Task ID: **R17-T025**. Returning to Lesson 15 on Browser Use, testing browser agents usually requires heavy external dependencies like Playwright, Chrome DevTools Protocol, or live network endpoints. In continuous integration environments and offline educational settings, this causes test flakiness, high latency, and network failures. Developers needed a fast, offline service adapter to test browser action guards deterministically."
>
> **Part 2: Show Your Change (~1m 20s)**  
> *(Point cursor at `15-browser-use/applied-labs/r17-t025/example.py`)*  
> "Looking at Pull Request number 85 on the Files changed tab:
>
> In `example.py`, I engineered an offline `BrowserServiceAdapter` that wraps the browser-action guard in a decoupled service interface.
> It simulates the browser environment locally in pure Python: maintaining a virtual DOM state, tracking current origin, recording simulated interaction latencies, and evaluating action guards before any virtual DOM mutation occurs.
> It supports standard browser verbs: `navigate`, `click`, `type_text`, and `screenshot`, intercepting disallowed actions without launching real browser processes.
>
> *(Scroll to `test_example.py`)*  
> In `test_example.py`, eight unit tests exercise the offline adapter: checking DOM state updates, guard rejections, origin isolation, simulated latencies, and reset behavior.
>
> *(Scroll to `15-browser-use/README.md`)*  
> In `15-browser-use/README.md`, I updated the documentation to explain how this offline adapter allows full regression testing without browser drivers or internet access.
>
> All 8 unit tests passed in under 2 milliseconds, and our verification gate confirmed robust error detection."

---

### Task 6: R17-T026 — Prompt-Template Escaping: Refactored Teaching Example (8:45 – 10:25) — 1m 40s
> **[CAMERA: SWITCH TO BROWSER ON PR #86 "FILES CHANGED" TAB]**
>
> **Part 1: Explain the Task (~20s)**  
> "Task ID: **R17-T026**. In Lesson 12 on Context Engineering, our earlier exploration of prompt escaping proved that escaping is essential, but monolithic implementations tightly couple sanitization logic directly inside application code. The problem was that learners and maintainers lacked a clean, modular abstraction that cleanly separates template compilation, variable validation, and pluggable escaping policies."
>
> **Part 2: Show Your Change (~1m 20s)**  
> *(Point cursor at `12-context-engineering/applied-labs/r17-t026/example.py`)*  
> "Examining Pull Request number 86 on the Files changed tab:
>
> In `example.py`, I refactored the prompt-escaping implementation into a production-grade, object-oriented architecture.
> I created the `EscapedPromptTemplate` class with an extensible `SanitizationPolicy` hierarchy:
> `StrictSanitizer` enforces aggressive character escaping and token stripping.
> `JSONBoundarySanitizer` uses structured data envelopes for high-security boundaries.
> `PassthroughSanitizer` allows controlled testing.
> The template engine handles variable discovery, missing parameter validation, and safe rendering in distinct, single-responsibility phases.
>
> *(Scroll to `test_example.py`)*  
> In `test_example.py`, 7 unit tests verify policy switching, parameter injection immunity, missing variable error reporting, and invariant preservation.
>
> *(Scroll to `12-context-engineering/README.md`)*  
> The lesson `README.md` was updated with the refactored architecture, highlighting the separation of concerns and clear modular design.
>
> All 7 unit tests passed, and offline verification checks confirmed complete contract fidelity."

---

### Task 7: R17-T027 — Allowlisted Action Policy with Worked Checks (10:25 – 12:05) — 1m 40s
> **[CAMERA: SWITCH TO BROWSER ON PR #87 "FILES CHANGED" TAB]**
>
> **Part 1: Explain the Task (~20s)**  
> "Task ID: **R17-T027**. In Lesson 6 on Building Trustworthy AI Agents, agents have access to tools that interact with files and systems. The problem was that without an allowlisted action policy and argument schema validation, an autonomous agent could call arbitrary system tools—like deleting critical files or accessing restricted paths. Furthermore, when an action is rejected, developers need clear, transparent explanations of why the refusal occurred."
>
> **Part 2: Show Your Change (~1m 20s)**  
> *(Point cursor at `06-building-trustworthy-agents/applied-labs/r17-t027/example.py`)*  
> "On the Files changed tab of Pull Request number 87:
>
> In `example.py`, I implemented `AllowedActionPolicy`, `GuardedActionDispatcher`, and a `StubExecutor`.
> The policy establishes an explicit tool allowlist: safe tools like `read` are permitted, while destructive tools like `delete` are strictly disallowed.
> In addition, it enforces argument validation—for example, verifying that `read` includes a valid, non-empty `path` string.
> If a disallowed tool is requested, the dispatcher raises `DisallowedToolError` before execution, ensuring the underlying executor is never touched.
> The file also includes `WORKED_EXPLANATIONS`, an auditable catalog documenting the exact input, expected outcome, and technical explanation for every scenario.
>
> *(Scroll to `test_example.py`)*  
> In `test_example.py`, 6 unit tests verify that allowed tools execute, disallowed tools are blocked, malformed arguments are caught, and the executor call count remains zero on rejections.
>
> *(Scroll to `06-building-trustworthy-agents/README.md`)*  
> In `README.md`, I added the applied lab overview and the worked explanation table.
>
> Verification showed all 6 tests passing, and our deliberate failure check confirmed proper exit codes."

---

### Task 8: R17-T028 — Bounded Agent Loop: Failure and Recovery (12:05 – 13:45) — 1m 40s
> **[CAMERA: SWITCH TO BROWSER ON PR #88 "FILES CHANGED" TAB]**
>
> **Part 1: Explain the Task (~20s)**  
> "Task ID: **R17-T028**. In Lesson 14 on Exploring Microsoft Agent Framework, agent orchestration workflows execute multi-step iterative loops. The problem was twofold: first, an agent running an unconstrained plan can enter endless loops, causing runaway token and inference costs; second, when encountering missing or invalid data, agents frequently crash rather than providing actionable diagnostic feedback that allows recovery on the next turn."
>
> **Part 2: Show Your Change (~1m 20s)**  
> *(Point cursor at `14-microsoft-agent-framework/applied-labs/r17-t028/example.py`)*  
> "Looking at Pull Request number 88 on the Files changed tab:
>
> In `example.py`, I implemented `BoundedAgentFixture` which enforces three strict operational guarantees:
> First, a step budget capped at three steps. Normal plans executing `[inspect, answer, stop]` complete with status `completed`. An endless plan terminates at step 3 with status `budget_exceeded`.
> Second, a stop invariant: once `stop` is dispatched, loop execution halts immediately and no subsequent tool calls are ever executed.
> Third, error diagnostics and recovery: inspecting missing or invalid keys emits a structured `MISSING_DATA` trace with explanatory remediation, allowing the agent to recover on the next valid step and complete successfully.
> Every step appends full telemetry to an `ActionTraceRecord`.
>
> *(Scroll to `test_example.py`)*  
> In `test_example.py`, 11 unit tests validate normal termination, budget cutoffs, stop invariants, missing data error diagnostics, and in-loop recovery.
>
> *(Scroll to `14-microsoft-agent-framework/README.md`)*  
> I updated `14-microsoft-agent-framework/README.md` with the applied lab reference, contract expectations, and execution instructions.
>
> All 11 tests passed in 0.001s, and our deliberate failure check verified our test gate."

---

### Task 9: R17-T029 — Trace Aggregation: Evaluation Experiment (13:45 – 15:25) — 1m 40s
> **[CAMERA: SWITCH TO BROWSER ON PR #89 "FILES CHANGED" TAB]**
>
> **Part 1: Explain the Task (~20s)**  
> "Task ID: **R17-T029**. In Lesson 16 on Deploying Scalable Agents, production agents emit distributed OpenTelemetry traces across tools and microservices. The problem was that raw telemetry spans must be aggregated by correlation ID without leaking confidential user prompts into metrics dashboards, and unclosed spans from crashed workers must not be assigned a misleading duration of zero milliseconds, which corrupts latency percentiles."
>
> **Part 2: Show Your Change (~1m 20s)**  
> *(Point cursor at `16-deploying-scalable-agents/applied-labs/r17-t029/example.py`)*  
> "On the Files changed tab of Pull Request number 89:
>
> In `example.py`, I built the `TraceAggregator` and a controlled evaluation experiment.
> The aggregator satisfies the canonical contract:
> Request A aggregates two tool calls with an exact duration of 12 milliseconds and status `success`.
> Request B captures operational errors and terminates with status `failure`.
> Request C models a missing end event: it is explicitly flagged as `incomplete` with `duration_ms=None`, strictly preventing false zero-duration records.
> Crucially, `AggregatedRequestSummary` excludes prompt contents entirely, enforcing telemetry privacy.
> Furthermore, I implemented an evaluation experiment benchmarking Small (9 events), Medium (81 events), and Large (330 events) workloads, proving linear $O(N)$ latency scaling and over 5 million events per second throughput.
>
> *(Scroll to `test_example.py`)*  
> In `test_example.py`, 7 unit tests verify canonical metrics, failure handling, incomplete span duration invariants, prompt privacy, and scaling trade-offs.
>
> *(Scroll to `16-deploying-scalable-agents/README.md`)*  
> I cross-linked the lab in `16-deploying-scalable-agents/README.md` detailing the correlation and privacy guarantees.
>
> All 7 tests passed cleanly, and verification confirmed our failure gate."

---

### Task 10: R17-T030 — Model-Manifest Selection: Scenario Assessment (15:25 – 17:05) — 1m 40s
> **[CAMERA: SWITCH TO BROWSER ON PR #90 "FILES CHANGED" TAB]**
>
> **Part 1: Explain the Task (~20s)**  
> "Task ID: **R17-T030**. In Lesson 17 on Creating Local AI Agents with Microsoft Foundry Local and Qwen, agents run on local workstations rather than the cloud. The problem is that local workstations have strict RAM and context window limits. Loading a model that exceeds workstation RAM causes catastrophic out-of-memory crashes, while models with inadequate context windows truncate prompts. Developers need an automated selector to screen model manifests against explicit constraints."
>
> **Part 2: Show Your Change (~1m 20s)**  
> *(Point cursor at `17-creating-local-ai-agents/applied-labs/r17-t030/example.py`)*  
> "Examining the Files changed tab of Pull Request number 90:
>
> In `example.py`, I created the `ManifestSelector` to screen local model catalogs against hardware constraints.
> In our canonical scenario: Fixture A requires 4 GB RAM and 2048 context tokens; Fixture B requires 8 GB RAM and 4096 context tokens. When evaluated against a 6 GB RAM budget and 1024 requested context tokens, the selector admits only Fixture A.
> Excluded models receive explicit diagnostics with actionable remediation codes like `EXCEEDS_RAM_BUDGET` and `INSUFFICIENT_CONTEXT`.
> In addition, I created three applied assessment questions with executable checks:
> Question 1 predicts the output under canonical constraints.
> Question 2 diagnoses why a high-RAM query with 8192 tokens fails due to context limits.
> Question 3 demonstrates why an inclusive boundary policy (`<= RAM`, `>= Context`) is essential to avoid starvation on exact-fit allocations.
>
> *(Scroll to `test_example.py`)*  
> In `test_example.py`, 9 unit tests validate canonical admission, diagnostic reporting, boundary invariants, and the three assessment check functions.
>
> *(Scroll to `17-creating-local-ai-agents/README.md`)*  
> The lesson `README.md` was updated with the applied lab reference and manifest screening documentation.
>
> All 9 tests passed, and verification confirmed that asserting Fixture B admission under a 6 GB budget triggers a non-zero test runner failure."

---

### Conclusion & Wrap-Up (17:05 – 17:30) — 25 Seconds
> **[CAMERA: SWITCH BACK TO FULL FACE ON CAMERA]**
>
> "To conclude, all ten coursework tasks—R17-T021 through R17-T030—have been completed, rigorously verified through automated unit tests and offline audit gates, and submitted as ten independent pull requests on GitHub from branch `student/e26b07f0681` to `S-AI-Projects/ai-agents-for-beginners`. 
>
> Every pull request is scoped to strictly four files, maintains a clean Git history, and adheres to the educational guidelines. Thank you very much for watching."
