# Faultline

[Launch the simulator](https://serpentile-c137.github.io/faultline/) · [Codex evidence](EVIDENCE.md) · [Build checks](https://github.com/serpentile-c137/faultline/actions)

Practice responding to an outage without touching real infrastructure. Test an architecture, watch requests fail, and recover under a 90-second simulated clock. No sign-in or cloud credentials required.

![Faultline sandbox](preview.png)

## Phase 1

Start **Quick tour** for a three-step exercise. Templates include a web store, lean API, read cluster and edge gateway. The six drills cover a flash sale, failed deployment, cold cache, database outage, lost route and overloaded gateway.

**Commander** uses a local beam search over repairs and replica additions. It retains two candidates per round for up to seven rounds, prioritizing error reduction and then operating cost. It estimates the effect on the same request sample. It cannot guarantee the cheapest solution or future stability. Optional language-model explanations require an already installed browser model.

**Replay** shows recorded topology, errors, throughput, p95, cost and events. Drag the scrubber, click an error bar or play the timeline. Snapshots show the start of each second, with actions during that second listed below. Replay is read-only and keeps the current or last incident in memory. Records store personal best scores, quickest recoveries and four achievements in browser storage.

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
