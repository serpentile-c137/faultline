export function simulate(nodes, traffic, fault, level, t) {
  const live = reachable(nodes);
  const count = (k) => nodes.filter((n) => n.k === k && live.has(n)).length;
  const load = Math.round(
    traffic *
      (1 +
        0.055 * Math.sin(t * 1.7) +
        0.035 * Math.sin(t * 0.45) +
        0.024 * Math.cos(t * 4.1)) *
      (fault === 0 ? level : 1),
  );
  const caps = [
    Infinity,
    count(1) * 9000,
    count(2) * 1800,
    Infinity,
    count(4) * 1200 * (1 + 2 * count(3)),
    nodes.some((n) => n.k === 5) ? count(5) * 4000 : Infinity,
  ];
  const cap = Math.min(...caps),
    ok = Math.min(load, cap);
  const error = 100 * (1 - ok / load);
  const latency = Math.round(
    20 +
      50 * (ok / (cap || 1)) ** 3 +
      error * 4 +
      (fault === 3 ? level : 0) +
      3 * Math.sin(t * 2),
  );
  return { load, ok, error, latency, live, caps, limit: caps.indexOf(cap) };
}

export const tiers = (nodes) =>
  [0, 5, 1, 2, 3]
    .map((k) => nodes.filter((n) => n.k === k || (k === 3 && n.k === 4)))
    .filter((g) => g.length);
export const linked = (a, b) => !b.block?.includes(a.id);
export const hourly = (nodes) =>
  nodes.reduce((sum, n) => sum + [0, 3, 6, 4, 15, 5][n.k], 0) / 100;
export function reachable(nodes) {
  const live = new Set();
  let previous = [];
  for (const group of tiers(nodes)) {
    for (const n of group)
      if (
        !n.down &&
        (!n.k || previous.some((a) => live.has(a) && linked(a, n)))
      )
        live.add(n);
    previous = group;
  }
  return live;
}
export function decode(code) {
  if (code.length > 9000) throw Error();
  const [rate, list] = JSON.parse(atob(code));
  if (
    !Number.isInteger(rate) ||
    rate < 100 ||
    rate > 8000 ||
    rate % 100 ||
    !Array.isArray(list) ||
    list.length > 16
  )
    throw Error();
  const nodes = list.map(([id, k, x, y, block, down]) => {
    if (
      !Number.isSafeInteger(id) ||
      id < 1 ||
      id > 1e6 ||
      !Number.isInteger(k) ||
      k < 0 ||
      k > 5 ||
      ![x, y].every(
        (v) => v === null || (Number.isFinite(v) && v >= 0 && v <= 1),
      ) ||
      !Array.isArray(block) ||
      !block.every(Number.isSafeInteger)
    )
      throw Error();
    return { id, k, x, y, block, down: !!down };
  });
  if (
    new Set(nodes.map((n) => n.id)).size !== nodes.length ||
    nodes.filter((n) => !n.k).length !== 1 ||
    ![1, 2, 4].every((k) => nodes.some((n) => n.k === k))
  )
    throw Error();
  return { rate, nodes };
}
