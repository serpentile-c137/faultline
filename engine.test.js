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
import { encode, contest, sample, summarize, winner } from "./battle.js";
const extended = (...ks) =>
  [...normal, ...ks].map((k, id) => ({ k, id: id + 1 }));
const stress = (...ks) => simulate(extended(...ks), 5200, -1, 3, 0);
test("queue allows more waiting and breaker sheds after 50 drops", () => {
  assert.ok(stress(6).latency > stress().latency);
  assert.equal(stress(9).drops[2], 50);
  assert.ok(stress(9).shed > 0);
});
test("edge responses bypass workers and replicas survive primary loss", () => {
  const s = stress(7);
  assert.equal(s.edgeHits, Math.ceil(s.load / 2));
  assert.equal(s.error, 0);
  const data = extended(8);
  data[5].down = true;
  assert.equal(simulate(data, 2400, -1, 3, 0).error, 0);
});
test("functions and autoscaling each expand compute capacity", () => {
  assert.equal(stress(10).multiplier, 2);
  assert.ok(stress(10).ok > stress().ok);
  assert.ok(stress(11).ok > stress().ok);
});
test("report preserves designs, fault and synchronized traffic", () => {
  const a = extended(),
    b = extended(7);
  const [x, y, f, rate] = contest(
    btoa(JSON.stringify([encode(a, 2400), encode(b, 2400), 0])),
  );
  const results = [x, y].map((side) =>
    Array.from({ length: 12 }, (_, t) => sample(side, rate, f, t)),
  );
  assert.deepEqual(
    results[0].map((r) => r.load),
    results[1].map((r) => r.load),
  );
  assert.equal(
    winner(summarize(x, results[0]), summarize(y, results[1])),
    "B wins",
  );
  assert.equal(
    winner(summarize(x, results[0]), summarize(x, results[0])),
    "Draw",
  );
  assert.throws(() =>
    contest(btoa(JSON.stringify([encode(a, 2400), encode(b, 100), 0]))),
  );
});
test("custom gateway capacity, cost and delay survive share links", () => {
  const nodes = extended(5);
  const gateway = nodes.at(-1);
  gateway.custom = {
    name: "Payments Ω",
    description: "Handles orders",
    rps: 500,
    ms: 0,
    cents: 45,
  };
  const base = simulate(nodes, 2400, -1, 3, 1);
  gateway.custom.ms = 120;
  const restored = decode(encode(nodes, 2400)).nodes;
  const changed = simulate(restored, 2400, -1, 3, 1);
  assert.equal(changed.ok, 500);
  assert.equal(changed.latency, base.latency + 120);
  assert.equal(hourly(restored), 0.79);
  assert.deepEqual(restored.at(-1).custom, gateway.custom);
  gateway.custom.rps = -1;
  assert.throws(() => decode(encode(nodes, 2400)));
});
import { hints } from "./hints.js";
test("hints adapt after fixing the API bottleneck", () => {
  const nodes = extended();
  const clues = () => hints(nodes, simulate(nodes, 2400, 0, 3, 0), 0, 0, []);
  assert.match(clues()[2], /five servers/);
  nodes.push(...[7, 8, 9].map((id) => ({ id, k: 2 })));
  assert.match(clues()[2], /cache/);
});
test("healthy sandbox and network delay offer distinct hints", () => {
  const nodes = extended();
  assert.match(
    hints(nodes, simulate(nodes, 2400, -1, 3, 0), -1, -1, [])[0],
    /healthy/,
  );
  assert.match(
    hints(nodes, simulate(nodes, 2400, 3, 250, 0), 3, -1, [])[2],
    /Stop fault/,
  );
});
