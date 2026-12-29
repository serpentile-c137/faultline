import test from "node:test";
import assert from "node:assert/strict";
import { simulate, decode, plan } from "./engine.js";
import { sample, winner, contest, encode } from "./battle.js";
const make = () => [0, 1, 2, 2, 3, 4].map((k, id) => ({ id: id + 1, k }));
test("battle failure starts at tick 3, clears at tick 10 and preserves design", () => {
  const a = make(),
    b = make();
  for (const fault of [0, 1, 2, 3]) {
    for (const t of [2, 3, 9, 10]) {
      const s = sample(a, 2400, fault, t);
      assert.equal(s.error > 0 || s.latency >= 100, t >= 3 && t < 10);
    }
  }
  assert.deepEqual(a, b);
});
test("battle breaks ties by latency before cost", () => {
  const a = { ok: 10, cost: 2, latency: 30 };
  assert.equal(winner(a, { ...a, latency: 31, cost: 1 }), "A wins");
  assert.equal(winner(a, { ...a, cost: 1 }), "B wins");
});
test("invalid links reject duplicate IDs, out-of-range rates and unknown faults", () => {
  const a = make();
  for (const r of [0, 99, 8100]) assert.throws(() => decode(encode(a, r)));
  const code = encode(a, 2400);
  assert.throws(() => contest(btoa(JSON.stringify([code, code, 4]))));
  a[1].id = a[0].id;
  assert.throws(() => decode(encode(a, 2400)));
});
test("recovery search can repair severed ingress without rewriting history", () => {
  const a = make();
  a[1].block = [1];
  const original = structuredClone(a);
  assert.equal(plan(a, 2400, -1, 3, 0).result.error, 0);
  assert.deepEqual(a, original);
});
test("60-second flash sale has equal demand and progressively fewer failures after repairs", () => {
  const a = make(),
    b = [...a, ...[7, 8, 9].map((id) => ({ id, k: 2 }))],
    c = [...b, { k: 3, id: 10 }, { k: 3, id: 11 }];
  for (let t = 0; t < 60; t++) {
    const [x, y, z] = [a, b, c].map((n) => simulate(n, 2400, 0, 3, t));
    assert.equal(x.load, y.load);
    assert.equal(y.load, z.load);
    assert.ok(x.ok < y.ok && y.ok < z.ok);
    assert.equal(z.error, 0);
  }
});
