# How Faultline works

```mermaid
flowchart LR
  A[Canvas, terminal and fault controls] --> B[Topology and scenario state]
  B --> C[Deterministic request engine]
  C --> D[Live counters and charts]
  C --> E[Incident snapshots]
  E --> F[Editable branch]
  F --> C
  G[Architecture battle] --> C
  B --> H[Recovery search]
  H --> C
  H --> I[Hints and Commander]
  C --> I
  B --> J[Local slots and encoded design links]
```

## Decision 1 · One kernel for practice and comparison

Early versions capped throughput at the smallest reachable tier. That made it impossible to explain successful cache hits during a storage bottleneck. Commit 1ba3418 introduced individual requests. The UI passes nodes, demand, fault, intensity and tick to engine.js. The result includes per-node counters and the number of drops per tier. Tests check that completed and dropped requests sum to demand.

A tick starts with empty queues, so a branch can reproduce an earlier load without replaying the entire session. The cost is a simplified model of backlogs and cold starts. This limits conclusions to the simulated design.

## Decision 2 · Preserve history when trying another repair

Each incident records a snapshot per simulated second. Branching copies the selected topology. Compare holds the edited design fixed for the remaining recorded ticks while the original retains its actual repairs. Battle uses separate design snapshots and the same tick sequence. It ranks successful requests, then mean p95, then cost. Replaying a link recomputes results with the installed engine version.

## Decision 3 · Keep the core exercise available without a model

The recovery search simulates candidates and keeps two per round. Optional local language models explain the situation. UI suggestions cannot execute terminal actions. The initial app bundle excludes the WebLLM runtime, loaded only on request. The trade-off is device-dependent model availability.

## Decision 4 · Store designs in the browser

Slots, presets and records use browser storage. Replay history stays in memory. Links carry the design itself. This permits anonymous sharing and makes links readable to recipients. Inputs are bounded and checked before restoration. Do not put secrets in descriptions. Scores are self-reported practice results.

## Decision 5 · Gate publication on user journeys

The Actions workflow builds static assets, serves dist on loopback and runs smoke.mjs against the production build before uploading Pages. The test covers custom components, the six drills, hints, persistence, replay, shared links and a narrow viewport. The width assertion does not certify mobile usability.
