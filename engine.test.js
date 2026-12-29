import test from "node:test";
import assert from "node:assert/strict";
import { simulate } from "./engine.js";
const run = (ids, fault = -1) =>
  simulate(
    ids.map((k) => ({ k })),
    2400,
    fault,
    3,
    0,
  );
const normal = [0, 1, 2, 2, 3, 4];
test("baseline handles all demand", () => assert.equal(run(normal).error, 0));
test("flash sale needs compute and storage", () => {
  assert.ok(run(normal, 0).error > 45);
  assert.ok(run([...normal, 2, 2, 2], 0).error > 15);
  assert.equal(run([...normal, 2, 2, 2, 3, 3], 0).error, 0);
});
test("cache loss limits storage", () =>
  assert.equal(run([0, 1, 2, 2, 4]).ok, 1200));
test("no API servers yields total outage", () =>
  assert.equal(run([0, 1, 3, 4]).error, 100));
import { hourly, decode } from "./engine.js";
test("cutting the only ingress disconnects downstream tiers", () => {
  const nodes = normal.map((k, id) => ({ k, id }));
  nodes[1].block = [0];
  assert.equal(simulate(nodes, 2400, -1, 3, 0).ok, 0);
  assert.equal(hourly(nodes), 0.34);
});
test("shared designs reject malformed nodes", () =>
  assert.throws(() => decode(btoa("[2400,[[1,99]]]"))));
import { plan } from "./engine.js";
const fleet = normal.map((k, id) => ({ k, id }));
test("deterministic cohorts account for every request", () => {
  for (const rate of [100, 2400, 8000]) {
    const a = simulate(fleet, rate, 0, 3, 6);
    assert.deepEqual(a, simulate(fleet, rate, 0, 3, 6));
    assert.equal(a.ok + a.drops.reduce((s, v) => s + v), a.load);
  }
});
test("cache hits survive database saturation and per-node counts conserve work", () => {
  const s = run([...normal, 2, 2, 2], 0);
  assert.ok(s.ok > 3600 && s.drops[4] > 0);
  assert.equal(
    [...s.counts]
      .filter(([n]) => [3, 4].includes(n.k))
      .reduce((a, [, v]) => a + v, 0),
    s.ok,
  );
});
test("queueing and network delay affect latency", () => {
  assert.ok(simulate(fleet, 3600, -1, 3, 0).queued > 0);
  assert.equal(
    simulate(fleet, 2400, 3, 250, 0).latency,
    simulate(fleet, 2400, -1, 3, 0).latency + 250,
  );
});
test("planner recovers a spike without mutating the input", () => {
  const p = plan(fleet, 2400, 0, 3, 0);
  assert.equal(p.result.error, 0);
  assert.equal(fleet.length, 6);
  assert.ok(p.actions.some((a) => a.k === 3));
});
