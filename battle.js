import { simulate, hourly, decode } from "./engine.js";
export function encode(nodes, rate) {
  return btoa(
    JSON.stringify([
      rate,
      nodes.map((n) => [n.id, n.k, n.x, n.y, n.block || [], n.down]),
    ]),
  );
}
export function contest(code) {
  if (code.length > 30000) throw Error();
  const [left, right, fault] = JSON.parse(atob(code));
  if (![0, 1, 2, 3].includes(fault)) throw Error();
  const a = decode(left),
    b = decode(right);
  if (a.rate !== b.rate) throw Error();
  return [a.nodes, b.nodes, fault, a.rate];
}
export function sample(nodes, rate, fault, t) {
  const impacted = t >= 3 && t < 10;
  const first = nodes.find((n) => n.k === 2 && !n.down);
  const fleet = impacted
    ? nodes.map((n) =>
        (fault === 1 && n === first) || (fault === 2 && n.k === 3)
          ? { ...n, down: true }
          : n,
      )
    : nodes;
  return simulate(fleet, rate, impacted ? fault : -1, fault === 3 ? 250 : 3, t);
}
export function summarize(nodes, rows) {
  const ok = rows.reduce((s, r) => s + r.ok, 0),
    load = rows.reduce((s, r) => s + r.load, 0);
  const cost = hourly(nodes),
    latency = rows.reduce((s, r) => s + r.latency, 0) / rows.length;
  return {
    ok,
    load,
    cost,
    latency,
    efficiency: ok / rows.length / cost,
    error: ((load - ok) * 100) / load,
  };
}
export function winner(a, b) {
  const diff = a.ok - b.ok || b.latency - a.latency || b.cost - a.cost;
  return diff === 0 ? "Draw" : diff > 0 ? "A wins" : "B wins";
}
