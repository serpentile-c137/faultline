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
  assert.ok(run([...normal, 2, 2, 2], 0).error > 45);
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
