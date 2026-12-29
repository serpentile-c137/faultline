# Faultline · Submission brief

**One-line pitch**

Practice recovering from a production outage, then rewind and measure what a different decision would have changed.

**Problem and solution**

A system diagram shows where traffic flows. It is harder to learn why requests still fail after adding servers. Faultline gives learners a timed incident, live metrics and a safe place to try a repair. In the flash-sale drill, three extra API workers shift the bottleneck to storage. Two more caches eliminate the remaining failures in the reference run. Replay lets a learner test another choice under the original traffic.

**Links for reviewers**

- [Live sandbox](https://serpentile-c137.github.io/faultline/)
- [Start the flash-sale drill](https://serpentile-c137.github.io/faultline/#drill=0)
- [Public source and history](https://github.com/serpentile-c137/faultline)
- [Agent instructions](../AGENTS.md)
- [Codex Evidence Pack](../EVIDENCE.md)
- [Tagged release and captioned video](https://github.com/serpentile-c137/faultline/releases/tag/v1.0.0)
- [Benchmark results](BENCHMARKS.md)

**Suggested review path**

Watch the two-minute demo or run the drill. Open Terminal, enter `scale api 5`, close the terminal and check the new limiting tier. Run `scale cache 3`. Hold recovery for five seconds, then open Replay, branch from zero, add a CDN and compare. The benchmark uses a fixed 60-second window. Interactive scores depend on how quickly you act.

**Scope**

The simulation is educational. Optional chat inference requires compatible hardware. Local recovery planning works without a download. Real tester outcomes have not been collected independently.
