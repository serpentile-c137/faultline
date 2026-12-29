# Faultline · Codex Evidence Pack

[Live app](https://serpentile-c137.github.io/faultline/) · [Source history](https://github.com/serpentile-c137/faultline/commits/master/) · [First Pages deployment](https://github.com/serpentile-c137/faultline/actions/runs/52454581991)

## Release evidence

[Submission brief](docs/SUBMISSION.md) · [Architecture decisions](docs/ARCHITECTURE.md) · [Benchmark](docs/BENCHMARKS.md) · [Feedback log](docs/FEEDBACK.md) · [Demo script](scripts/demo.mjs)

The creator requested custom components, explanations and optional hints. Codex implemented and tested these changes in 822bad0 and 91842d2. The release adds five regression tests covering fault boundaries, tie breaking, malformed links, recovery without mutation and equal demand across 60 ticks. All 22 Node tests passed locally. The reference run dropped 216,551 requests before scaling, 72,284 after adding compute and zero after adding caches.

## Build record

The project began in an empty workspace. The initial sandbox and its tests were committed together after implementation. This is a retrospective map of the work, not a timestamped transcript of each stage.

| Stage | Codex work and decision | Evidence |
|---|---|---|
| Understand | Reviewed the challenge rubric and narrowed the project to practicing outages without cloud resources. | [Brief](https://www.geeksforgeeks.org/build-with-codex-access-code), README walkthrough |
| Plan | Combined visual architecture experiments with timed recovery and a measurable success condition. | Six scenarios and recovery targets in main.js |
| Design | Chose a deterministic capacity model for reproducible drills. Isolated math from DOM updates. | engine.js, README limitations |
| Build | Implemented the canvas, failure controls, charts and scoring, followed by routing, persistence and reporting. | [Baseline](https://github.com/serpentile-c137/faultline/commit/ea581d1), [Extension](https://github.com/serpentile-c137/faultline/commit/20a2fb4) |
| Debug | Replaced whole-library icon imports with selected icons after Vite flagged a 508.59 kB JS bundle. The initial optimized build emitted 18.02 kB and the extended one 23.19 kB. | main.js imports, npm run build |
| Verify | Used Node tests for the model and Chrome via Playwright for user journeys. | engine.test.js, smoke.mjs |
| Ship | Set relative asset paths for the repository subdirectory. Enabled GitHub Pages and checked the public build. | package.json and deployment above |
| Automate | Added clean install, unit tests and build on pushes and PRs. The publish job depends on the build. | [.github/workflows/check.yml](.github/workflows/check.yml) |

## Model and effort disclosure

The project’s two linked local Codex session records contained 13 turn-context entries when checked on 29 December 2026. All recorded the same model identifier, `gpt-6.3-astra`, and reasoning effort, `low`. The rows below group those settings by work period. The source is session metadata. Raw sessions and personal paths are excluded.

| Work period (UTC) | Entries | Model | Effort | Observable output |
|---|---:|---|---|---|
| Dec 28, 11:46–13:12 | 4 | gpt-6.3-astra | low | Scope, challenge research and first sandbox |
| Dec 29, 04:18–05:17 | 4 | gpt-6.3-astra | low | Initial release, request engine and first expansion |
| Dec 29, 05:24–05:42 | 4 | gpt-6.3-astra | low | Battles, replay branches, custom components and hints |
| Dec 29, 05:49 | 1 | gpt-6.3-astra | low | Release preparation and evidence review |

The recorded settings stayed constant. There is no evidence of a deliberate change of effort between tasks. The project used deterministic tests, repeatable browser checks and a measured benchmark to verify outputs. The in-app AI options are separate from the coding model.

The verification effort focused on simulation invariants and multi-step recovery. For example, adding compute alone cannot fix a storage bottleneck. The tests check both the intermediate failure and the recovered state. Formatting was handled by Prettier, arithmetic by the simulation engine, and repeated build checks by CI.

## Original baseline verification

For the current suite, run `npm test`, `npm run build`, and `npm run smoke` with the dev server running. The original baseline follows. Browser checks cover a disconnected route, slot restoration, URL restoration, fault injection and all three incident reports. Browser-local AI generation depends on a compatible installed model and was not verified.

Verified six Node tests and the production build. The first public probe reached Pages before deployment finished. After the publish job succeeded, the extended Chrome suite passed against the public URL, including all three recovery paths.

## Phase 1 iteration

The original pooled throughput model could not describe partially successful cache reads. The new engine routes each request, tracks per-instance service times, and accounts for every dropped request. A regression test exposed an absent API tier being skipped during routing. The engine now fails closed when a mandatory tier is absent. The cache saturation test now checks continued cache service and database drops independently.

The local recovery planner compares possible repairs against the same requests before suggesting changes. An automated test verifies a recovered flash-sale projection and confirms the input fleet remains unchanged. No cloud credentials are required.

The Phase 1 local check passed ten Node tests and six Chrome incident recoveries. Additional browser checks cover guided onboarding, templates, planner output, route removal, saved designs, timeline playback and seeking, persistent achievements and a 390-pixel viewport width check. The optional browser language model was not tested.

## Phase 2 iteration

The same simulation kernel drives the landing demo, live sandbox, side-by-side battles and alternate outcomes. A battle report encodes both designs and the fault. Reopening it recomputes the comparison. The test suite checks equal request counts across both sides, draw behavior, and rejection of mismatched traffic rates.

The six additional components use explicit deterministic assumptions documented in the README. Four new tests bring the Node suite to 14. Local Chrome journeys covered the landing preview, all six component controls, battle link reproduction, a shared drill start, planner conversation, branching a flash-sale replay and all six recoveries.

The chat UI supports browser LanguageModel and optional WebLLM. A production build isolates WebLLM in a lazy chunk of about 6.1 MB before compression. No hosted credential is embedded. The local planner path was exercised. Real model inference was not verified.

## Custom components

Custom instances reuse an existing routing role with configurable service rate, added latency and hourly cost. The 15th Node test verifies the cost, 120 ms delay, 500 req/s capacity, Unicode name round-trip and rejection of negative capacity. Chrome exercised library explanations, the client info button, creation, instance editing, reloading a saved design, deleting the preset independently and reproducing its shared battle.
