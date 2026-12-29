import { cpus } from "node:os";
import { simulate, hourly } from "../engine.js";
const base = [0, 1, 2, 2, 3, 4];
const configs = [
  ["Store", base, 2400, 1],
  ["Flash sale", base, 2400, 3],
  ["Five APIs", [...base, 2, 2, 2], 2400, 3],
  ["Five APIs + three caches", [...base, 2, 2, 2, 3, 3], 2400, 3],
  ["Maximum slider stress", [...base, 2, 2, 2, 3, 3, 5, 7, 8, 9, 10], 8000, 10],
];
console.log(
  "# Simulation benchmark\n\n" +
    cpus()[0].model +
    " · " +
    process.platform +
    " " +
    process.arch +
    " · Node " +
    process.version +
    "\n\nEach row runs ten warm-ups then 60 one-second cohorts at ticks 0–59. Rates include deterministic jitter. CPU-side elapsed time excludes DOM work. P95 here measures how long a simulation tick takes on this machine. The app separately reports simulated request latency.\n\n| Design | Base × load | Requests | Failed | Cost/h | Median tick | P95 tick |\n|---|---:|---:|---:|---:|---:|---:|",
);
for (const [name, ids, rate, mult] of configs) {
  const nodes = ids.map((k, id) => ({ k, id }));
  let total = 0,
    lost = 0;
  const durations = [];
  for (let i = -10; i < 60; i++) {
    const start = performance.now();
    const s = simulate(nodes, rate, 0, mult, i);
    const duration = performance.now() - start;
    if (i < 0) continue;
    durations.push(duration);
    total += s.load;
    lost += s.load - s.ok;
  }
  durations.sort((a, b) => a - b);
  console.log(
    "| " +
      [
        name,
        rate + " × " + mult,
        total,
        lost,
        "$" + hourly(nodes).toFixed(2),
        ((durations[29] + durations[30]) / 2).toFixed(2) + " ms",
        durations[56].toFixed(2) + " ms",
      ].join(" | ") +
      " |",
  );
}
console.log(
  "\nRun `npm run --silent benchmark` to repeat. Timing depends on hardware and background work. The 16-node stress design adds a gateway, CDN, replica, breaker and autoscaler to the scaled store. It exercises overload, not a recommended production configuration.",
);
