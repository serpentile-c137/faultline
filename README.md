# Faultline

[Launch the simulator](https://serpentile-c137.github.io/faultline/) · [Codex evidence](EVIDENCE.md) · [Build checks](https://github.com/serpentile-c137/faultline/actions)

Practice responding to an outage without touching real infrastructure. Test an architecture, watch requests fail, and recover under a 90-second simulated clock. No sign-in or cloud credentials required.

## Faultline in 53 seconds

[▶ Watch the screen recording (0:53)](https://serpentile-c137.github.io/faultline/faultline-60s.mp4) · [Try the flash-sale drill](https://serpentile-c137.github.io/faultline/#drill=0)

[![Watch a traffic spike, inspect Commander’s recovery plan, scale the system and compare two architectures in Battle.](docs/demo.gif)](https://serpentile-c137.github.io/faultline/faultline-60s.mp4)

## Reviewer guide

[Two-minute captioned demo](https://github.com/serpentile-c137/faultline/releases/download/v1.0.0/Faultline-demo.mp4) · [Transcript](docs/TRANSCRIPT.txt) · [Release](https://github.com/serpentile-c137/faultline/releases/tag/v1.0.0) · [Architecture decisions](docs/ARCHITECTURE.md) · [Playtest](docs/FEEDBACK.md)

**Why did adding servers leave 72,284 requests unserved?** In a repeatable 60-second flash sale, compute recovered before storage did. Try [the timed drill](https://serpentile-c137.github.io/faultline/#drill=0) to see the bottleneck move.

| Design | Completed out of 432,551 | Failed | Simulated cost/h |
|---|---:|---:|---:|
| Two APIs and one cache | 216,000 | 216,551 | $0.34 |
| Five APIs and one cache | 360,267 | 72,284 | $0.52 |
| Five APIs and three caches | 432,551 | 0 | $0.60 |

[See the measurement method](docs/BENCHMARKS.md). Run `npm run benchmark` to repeat it. The numbers describe this simulation only.

## Custom components

Choose **＋ Custom component** and select a built-in role. Give it a name and description. Set its service capacity, extra delay per request and hourly cost. For example, a gateway with 500 req/s capacity and 120 ms delay limits the default store to 500 completed requests per second. The delay is applied after service and does not occupy the worker.

Click **ⓘ** in the library or on the canvas to learn how a component routes requests and what it costs. Editing a library preset affects future additions. Editing a canvas instance affects only that node. Presets live in browser storage. Designs and battle links include the settings and descriptions of placed components, so keep sensitive details out of them.

## Explore the lab

1. On the start screen, drag the traffic slider and scale the system. Click the Faultline logo to revisit this demo.
2. Open **Battle**. Pick the current topology, templates or saved slots. Each side gets identical demand for 12 simulated seconds. The fault runs during seconds 3–9 inclusive. Completed requests determine the winner, with mean p95 and hourly cost as tie breakers. Share the report URL to reproduce it. Both architectures are readable in the link.
3. From **Incidents → Share a challenge**, copy a drill link. The recipient starts the clock explicitly. Try [Flash sale](https://serpentile-c137.github.io/faultline/#drill=0).
4. Select **Replay → Branch from this second**. This leaves the active drill and opens a paused copy. Make repairs and choose Compare. It holds your edited topology fixed from that second through the recording, against the original traffic schedule. The recording stays available in memory.
5. Ask **Commander** about cost, recovery or feedback. The default planner uses deterministic intent matching. For free-form chat, enable the browser's installed LanguageModel or choose an optional WebGPU download of Qwen2.5-0.5B-Instruct through WebLLM. Model files come from external hosts and can consume hundreds of MB. Generation runs locally. Replies may be wrong and never execute commands. Chat history lasts for the open dialog.

### Advanced components

| Component | Educational model |
|---|---|
| Message queue | Up to 12,000/s, extends compute wait to 65 ms within each cohort |
| CDN | 24,000/s, serves alternating requests at the edge |
| Read replica | 1,200/s, shares database reads and provides failover |
| Circuit breaker | 15,000/s, opens for the rest of a cohort after 50 API or storage drops or when all storage is offline |
| Autoscaler | 15,000/s control tier, applies up to 3× API service capacity at a flat fee |
| Function | 2,400/s alongside API workers with an 8 ms startup per cohort |

## Guided practice

Start **Quick tour** for a three-step exercise. Templates include a web store, lean API, read cluster and edge gateway. The six drills cover a flash sale, failed deployment, cold cache, database outage, lost route and overloaded gateway.

**Commander** uses a local beam search over repairs and replica additions. It retains two candidates per round for up to seven rounds, prioritizing error reduction and then operating cost. It estimates the effect on the same request sample. It cannot guarantee the cheapest solution or future stability. The optional chat can use an installed browser model or an on-demand WebGPU download.

**Replay** shows recorded topology, errors, throughput, p95, cost and events. Drag the scrubber, click an error bar or play the timeline. Snapshots show the start of each second, with actions during that second listed below. Replay preserves the original when branching and keeps the current or last incident in memory. Records store personal best scores, quickest recoveries and four achievements in browser storage.

## A 90-second walkthrough

1. Open Sandbox and inject a 3× traffic spike. Compare incoming demand with completed requests. Stop the fault.
2. Start Incidents → Flash sale. Open Terminal and run `scale api 5`. Throughput still falls short because storage is saturated. Run `scale cache 3`, close the terminal and hold the recovery target for five seconds.
3. Open Postmortem and download the timeline. Compare costs against the baseline of $0.34/hour. Local AI commentary requires an already available browser LanguageModel. The report works independently.
4. Reset and select a server → Edit incoming routes. Disconnect its load balancer and inspect the new error rate. Save & share stores three local slots or copies a URL containing the design. Anyone with the URL can read it. To load a link, open it in a fresh tab.

Terminal commands include `status`, `logs`, `restart 3` and `scale api 5`. Scale increases replicas to a target count. Select nodes to remove replicas. The 16-node limit keeps the canvas legible.

## Reproduce

Use Node 22.12+ and npm. Run `npm ci`, then `npm run dev`. In another terminal run `npm test` and `node smoke.mjs` with Chrome installed. Override LAB_URL for a deployed build. Run `npm run build` to generate dist. GitHub Actions checks pushes and pull requests and publishes master to Pages.

## Simulation boundaries

Each simulated second starts a deterministic cohort with empty queues. Requests arrive with jitter and follow connected round-robin routes. A balancer serves up to 9,000 requests/s, gateway 4,000, API server 1,800, cache 6,000 and database 1,200. Each node processes work serially. A wait over 12 ms at any hop or exhaustion of the one-second service budget drops the request. For C reachable caches an API sends 2C out of each 1+2C reads to cache. A live database route is required. P95 covers completed requests including synthetic network delay. A total outage displays a 1,000 ms timeout. There is no cross-second backlog, replication, or real infrastructure. Costs include offline nodes. Use the model for learning and comparisons.

The score starts at 1,000 and deducts five points per second, one per 500 failed requests and ten per node. Timeout scores zero. Pausing freezes simulated time. Scores are for self-practice.

## Optional hints

Select **Get a hint** above the canvas in the sandbox or during a drill. The first clue points to a symptom. Next hint reveals a diagnosis and then a suggested action. The clock pauses while reading, with no scoring penalty. Ask again after a repair for guidance based on the new state.


## Rebuild the two-minute release demo

The short README preview comes from a separate screen recording. With the dev server running, Chrome and FFmpeg installed, run `npm run demo`. The script captures the actual interface in 24 five-second scenes and writes a silent, captioned MP4 and transcript under release/. Playback timing is edited for readability.
