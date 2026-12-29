// Each one-second cohort starts with empty queues. Times are in milliseconds.
export const capacity = [Infinity, 9000, 1800, 6000, 1200, 4000];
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
    drops = Array(6).fill(0),
    hist = new Uint32Array(1500);
  const routes = new Map();
  groups.forEach((group, i) =>
    group.forEach((n) => {
      const targets = (groups[i + 1] || []).filter(
        (b) => live.has(b) && linked(n, b),
      );
      routes.set(n, {
        targets,
        cache: targets.filter((b) => b.k === 3),
        db: targets.filter((b) => b.k === 4),
        cursor: 0,
        hits: 0,
        miss: 0,
      });
    }),
  );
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
      if (n.k === 2) {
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
      const start = Math.max(time, next.get(n) || 0);
      if (start - time > 12 || counts.get(n) >= capacity[n.k]) {
        drops[n.k]++;
        break;
      }
      if (start - time > 0.01) queued++;
      time = start + 1000 / capacity[n.k];
      next.set(n, time);
      counts.set(n, counts.get(n) + 1);
      if (i === groups.length - 1) {
        ok++;
        hist[
          Math.min(
            1499,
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
