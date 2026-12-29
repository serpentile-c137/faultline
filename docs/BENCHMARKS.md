# Simulation benchmark

Apple M3 · darwin arm64 · Node v26.5.1

Each row runs ten warm-ups then 60 one-second cohorts at ticks 0–59. Rates include deterministic jitter. CPU-side elapsed time excludes DOM work. P95 here measures how long a simulation tick takes on this machine. The app separately reports simulated request latency.

| Design | Base × load | Requests | Failed | Cost/h | Median tick | P95 tick |
|---|---:|---:|---:|---:|---:|---:|
| Store | 2400 × 1 | 144185 | 0 | $0.34 | 0.74 ms | 0.84 ms |
| Flash sale | 2400 × 3 | 432551 | 216551 | $0.34 | 1.61 ms | 1.94 ms |
| Five APIs | 2400 × 3 | 432551 | 72284 | $0.52 | 1.96 ms | 2.09 ms |
| Five APIs + three caches | 2400 × 3 | 432551 | 0 | $0.60 | 2.17 ms | 2.29 ms |
| Maximum slider stress | 8000 × 10 | 4806111 | 3846176 | $0.98 | 10.44 ms | 10.87 ms |

Run `npm run --silent benchmark` to repeat. Timing depends on hardware and background work. The 16-node stress design adds a gateway, CDN, replica, breaker and autoscaler to the scaled store. It exercises overload, not a recommended production configuration.
