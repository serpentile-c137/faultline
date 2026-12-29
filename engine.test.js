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
