Keep the simulation deterministic and independent of the DOM in engine.js. Update README assumptions and tests with any capacity changes. Keep faults entirely simulated. Run npm test and npm run build before handoff. With Chrome installed and the dev server on localhost port 5173, run node smoke.mjs to exercise the six recovery paths, tour, planner, replay and records.

## Release verification

- Run npm run benchmark after engine changes. Report the request count and failure count separately from host timing. Update docs/BENCHMARKS.md with the measured environment.
- Test the production URL through LAB_URL with npm run smoke. Chrome uses a fresh profile. Keep all six scenarios and the optional hints accessible without a model.
- Record model and effort settings only when observed. Do not commit raw session files, profile data or credentials.
- Keep screenshots and release documentation aligned with the shipped interface. The demo script requires Chrome and FFmpeg.
