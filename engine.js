// Each one-second cohort starts with empty queues. Times are in milliseconds.
export const capacity = [
  Infinity,
  9000,
  1800,
  6000,
  1200,
  4000,
  12000,
  24000,
  1200,
  15000,
  15000,
  2400,
];
export const serviceRate = (n) => n.custom?.rps ?? capacity[n.k];
export function validCustom(c) {
  return (
    c &&
    typeof c.name === "string" &&
    c.name.trim().length > 0 &&
    c.name.length <= 28 &&
    typeof c.description === "string" &&
    c.description.length <= 180 &&
    Number.isInteger(c.rps) &&
    c.rps >= 10 &&
    c.rps <= 100000 &&
    Number.isInteger(c.ms) &&
    c.ms >= 0 &&
    c.ms <= 500 &&
    Number.isInteger(c.cents) &&
    c.cents >= 0 &&
    c.cents <= 100000
  );
}
export function simulate(nodes, traffic, fault, level, t) {
  const live = reachable(nodes),
    groups = tiers(nodes);
  const load = Math.round(
    traffic *
      (1 +
        0.055 * Math.sin(t * 1.7) +
        0.035 * Math.sin(t * 0.45) +
        0.024 * Math.cos(t * 4.1)) *
      (fault === 0 ? level : 1),
  );
  const counts = new Map(nodes.map((n) => [n, 0])),
    next = new Map(),
    drops = Array(capacity.length).fill(0),
    hist = new Uint32Array(8000);
  const routes = new Map();
  groups.forEach((group, i) =>
    group.forEach((n) => {
      const targets = (groups[i + 1] || []).filter(
        (b) => live.has(b) && linked(n, b),
      );
      routes.set(n, {
        targets,
        cache: targets.filter((b) => b.k === 3),
        db: targets.filter((b) => b.k === 4 || b.k === 8),
        cursor: 0,
        hits: 0,
        miss: 0,
      });
    }),
  );
  const online = (k) => nodes.some((n) => n.k === k && live.has(n));
  const workers = nodes
    .filter((n) => n.k === 2 && live.has(n))
    .reduce((s, n) => s + serviceRate(n), 0);
  const multiplier = online(10)
    ? Math.min(3, Math.max(1, Math.ceil(load / (workers || 1))))
    : 1;
  const rate = (n) => serviceRate(n) * (n.k === 2 ? multiplier : 1);
  const onlineQueue = online(6);
  let shed = 0,
    edgeHits = 0;
  const missing = [1, 2, 4].some((k) => !nodes.some((n) => n.k === k));
  let ok = 0,
    queued = 0;
  for (let j = 0; j < load; j++) {
    const arrival = ((j + 0.22 * Math.sin(j * 7 + t)) * 1000) / load;
    let time = arrival,
      n = groups[0][0];
    if (!live.has(n) || missing) {
      drops[0]++;
      continue;
    }
    counts.set(n, counts.get(n) + 1);
    for (let i = 1; i < groups.length; i++) {
      const r = routes.get(n);
      let dest;
      if (n.k === 2 || n.k === 11) {
        const hit = r.cursor++ % (1 + 2 * r.cache.length) !== 0;
        dest =
          r.db.length &&
          (hit
            ? r.cache[r.hits++ % r.cache.length]
            : r.db[r.miss++ % r.db.length]);
      } else dest = r.targets[r.cursor++ % r.targets.length];
      if (!dest) {
        drops[n.k === 2 ? 4 : groups[i][0].k]++;
        break;
      }
      n = dest;
      if (
        n.k === 9 &&
        ((!online(4) && !online(8)) || drops[2] + drops[4] >= 50)
      ) {
        drops[9]++;
        shed++;
        break;
      }
      const start = Math.max(time, next.get(n) || (n.k === 11 ? 8 : 0));
      if (
        start - time > (onlineQueue && (n.k === 2 || n.k === 11) ? 65 : 12) ||
        counts.get(n) >= rate(n)
      ) {
        drops[n.k]++;
        break;
      }
      if (start - time > 0.01) queued++;
      time = start + 1000 / rate(n);
      next.set(n, time);
      time += n.custom?.ms || 0;
      counts.set(n, counts.get(n) + 1);
      const edge = n.k === 7 && j % 2 === 0;
      if (edge) edgeHits++;
      if (edge || i === groups.length - 1) {
        ok++;
        hist[
          Math.min(
            7999,
            Math.round(
              time -
                arrival +
                15 +
                2 * Math.sin(t * 1.23) +
                ((j * 17) % 13) +
                (fault === 3 ? level : 0),
            ),
          )
        ]++;
        break;
      }
    }
  }
  let latency = 0,
    remain = Math.ceil(0.95 * ok);
  if (!ok) latency = 1000;
  else while (remain > hist[latency]) remain -= hist[latency++];
  return {
    load,
    ok,
    error: (100 * (load - ok)) / load,
    latency,
    live,
    counts,
    drops,
    queued,
    multiplier,
    edgeHits,
    shed,
    limit: drops.indexOf(Math.max(...drops)),
  };
}

// Best-first search over repairs, evaluated against identical request cohorts.
export function plan(nodes, rate, fault, level, t) {
  const assess = (state, actions) => {
    const result = simulate(state, rate, fault, level, t);
    return {
      state,
      actions,
      result,
      loss: result.error * 1000 + hourly(state) * 10 + actions.length * 0.01,
    };
  };
  const root = assess(nodes, []);
  let best = root,
    frontier = [root];
  if (!root.result.error) return root;
  for (let d = 0; d < 7; d++) {
    const candidates = [];
    for (const { state, actions, result } of frontier) {
      const add = (s, a) => candidates.push(assess(s, [...actions, a]));
      for (const n of state.filter((n) => n.down || n.block?.length)) {
        add(
          state.map((a) => (a === n ? { ...n, down: false, block: [] } : a)),
          { id: n.id },
        );
      }
      if (state.length < 16)
        for (const k of [1, 2, 3, 4, 5]) {
          if (!(result.drops[k] || (k === 3 && result.drops[4]))) continue;
          add([...state, { id: Math.max(...state.map((n) => n.id)) + 1, k }], {
            k,
          });
        }
    }
    candidates.sort((a, b) => a.loss - b.loss);
    if (!candidates.length) break;
    if (candidates[0].loss < best.loss) best = candidates[0];
    if (!best.result.error) break;
    frontier = candidates.slice(0, 2);
  }
  return best;
}
export const tiers = (nodes) =>
  [0, 7, 5, 9, 1, 6, 10, 2, 3]
    .map((k) =>
      nodes.filter(
        (n) =>
          n.k === k ||
          (k === 3 && [4, 8].includes(n.k)) ||
          (k === 2 && n.k === 11),
      ),
    )
    .filter((g) => g.length);
export const linked = (a, b) => !b.block?.includes(a.id);
export const hourly = (nodes) =>
  nodes.reduce(
    (sum, n) =>
      sum + (n.custom?.cents ?? [0, 3, 6, 4, 15, 5, 4, 7, 10, 2, 14, 9][n.k]),
    0,
  ) / 100;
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
  if (code.length > 40000) throw Error();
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
  const nodes = list.map(([id, k, x, y, block, down, custom]) => {
    if (
      !Number.isSafeInteger(id) ||
      id < 1 ||
      id > 1e6 ||
      !Number.isInteger(k) ||
      k < 0 ||
      k >= capacity.length ||
      ![x, y].every(
        (v) => v === null || (Number.isFinite(v) && v >= 0 && v <= 1),
      ) ||
      (custom != null && (!k || !validCustom(custom))) ||
      !Array.isArray(block) ||
      !block.every(Number.isSafeInteger)
    )
      throw Error();
    return { id, k, x, y, block, down: !!down, ...(custom ? { custom } : {}) };
  });
  if (
    new Set(nodes.map((n) => n.id)).size !== nodes.length ||
    nodes.filter((n) => !n.k).length !== 1 ||
    ![1, 2, 4].every((k) => nodes.some((n) => n.k === k))
  )
    throw Error();
  return { rate, nodes };
}
