export function simulate(nodes, traffic, fault, level, t) {
  const count = (k) => nodes.filter((n) => n.k === k && !n.down).length;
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
    count(5) ? count(5) * 4000 : Infinity,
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
  return { load, ok, error, latency, caps, limit: caps.indexOf(cap) };
}
