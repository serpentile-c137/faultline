# Faultline

[Launch the simulator](https://serpentile-c137.github.io/faultline/) · [Codex evidence](EVIDENCE.md) · [Build checks](https://github.com/serpentile-c137/faultline/actions)

Practice responding to an outage without touching real infrastructure. Test an architecture, watch requests fail, and recover under a 90-second simulated clock. No sign-in or cloud credentials required.

![Faultline sandbox](preview.png)

## A 90-second walkthrough

1. Open Sandbox and inject a 3× traffic spike. Compare incoming demand with completed requests. Stop the fault.
2. Start Incidents → Flash sale. Open Terminal and run `scale api 5`. Throughput still falls short because storage is saturated. Run `scale cache 3`, close the terminal and hold the recovery target for five seconds.
3. Open Postmortem and download the timeline. Compare costs against the baseline of $0.34/hour. Local AI commentary requires an already available browser LanguageModel. The report works independently.
4. Reset and select a server → Edit incoming routes. Disconnect its load balancer and inspect the new error rate. Save & share stores three local slots or copies a URL containing the design. Anyone with the URL can read it. To load a link, open it in a fresh tab.

Terminal commands include `status`, `logs`, `restart 3` and `scale api 5`. Scale increases replicas to a target count. Select nodes to remove replicas. The 16-node limit keeps the canvas legible.

## Reproduce

Use Node 22.12+ and npm. Run `npm ci`, then `npm run dev`. In another terminal run `npm test` and `node smoke.mjs` with Chrome installed. Override LAB_URL for a deployed build. Run `npm run build` to generate dist. GitHub Actions checks pushes and pull requests and publishes master to Pages.

## Simulation boundaries

Every simulated second, deterministic waves vary request volume. The smallest reachable tier capacity caps throughput. Each balancer handles 9,000 requests/s, gateway 4,000, API server 1,800 and database 1,200. Each cache adds twice the base storage capacity. Routes determine reachability between adjacent tiers. Capacity is pooled within a tier, so the model does not simulate per-path queues. Dragging changes layout only. Latency is a synthetic utilization curve with error and delay penalties. Charts start with a simulated baseline. Prices are illustrative and include offline instances. Use these exercises for learning, not production sizing.

The score starts at 1,000 and deducts five points per second, one per 500 failed requests and ten per node. Timeout scores zero. Pausing freezes simulated time. Scores are for self-practice.
