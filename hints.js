// Keep the first clue observational. Only the third reveals a specific action.
export function hints(nodes, stats, active, mission, names) {
  const offline = nodes.find(
    (n) => n.down && (n.k === stats.limit || (n.k === 3 && stats.limit === 4)),
  );
  const blocked = nodes.find(
    (n) => n.block?.length && !n.down && !stats.live.has(n),
  );
  if (stats.error < 1 && stats.latency < 100) {
    if (mission >= 0)
      return [
        "You’re inside both recovery targets.",
        "Watch the healthy-seconds counter. A traffic peak can still interrupt recovery.",
        "Keep errors below 1% and p95 below 100 ms for five consecutive seconds. Resume if paused.",
      ];
    return [
      "The system is healthy. Compare incoming traffic with throughput.",
      "Try a traffic spike and watch which tier turns red first.",
      "Choose Traffic spike, set intensity to 3× and click Inject fault. Ask for another hint once errors appear.",
    ];
  }
  if (stats.error < 1) {
    const slow = nodes
      .filter((n) => stats.live.has(n) && n.custom?.ms)
      .sort((a, b) => b.custom.ms - a.custom.ms)[0];
    return [
      "Most requests succeed. Which metric is still above its target?",
      "P95 latency is " +
        stats.latency +
        " ms. Check the network delay, custom delays and queueing.",
      active === 3
        ? "Click Stop fault to remove the network delay."
        : slow
          ? "Inspect node #" + slow.id + " and reduce its added delay."
          : "Check the busiest tier. Add capacity there and watch for shorter queue waits.",
    ];
  }
  if (blocked)
    return [
      "Follow the request path from Clients. Where does traffic stop?",
      names[blocked.k] +
        " #" +
        blocked.id +
        " is online but has no reachable input.",
      "Select that node, open Edit incoming routes and connect a healthy upstream node.",
    ];
  if (offline)
    return [
      "Look for a red status dot. Which component went offline?",
      names[offline.k] +
        " #" +
        offline.id +
        " is offline. Check how that affects downstream traffic.",
      "Select the offline node and choose Restart, or enter restart " +
        offline.id +
        " in Terminal.",
    ];
  const k = stats.limit;
  const count = nodes.filter((n) => n.k === k && stats.live.has(n)).length;
  const detail =
    stats.drops[k].toLocaleString() +
    " requests were dropped at the " +
    names[k] +
    " tier this second.";
  let action =
    "Add another " +
    names[k] +
    " from Components and check the error rate again.";
  if (k === 4)
    action =
      "Add a cache to reduce database reads, or add a read replica. Check the next bottleneck.";
  if (k === 9)
    action =
      "Check API and database drops. Restore unavailable storage or add capacity behind the breaker.";
  if (k === 2 && mission === 0 && count < 5)
    action =
      "Bring the API tier up to five servers. Then check whether storage can handle the extra reads.";
  if (k === 5 && mission === 5)
    action =
      "Add a second gateway. Check API and storage capacity once ingress recovers.";
  if (nodes.length >= 16)
    action =
      "The canvas is full. Remove a redundant instance from another tier before adding capacity.";
  return [
    "Compare incoming traffic and throughput. Which tier is dropping the most requests?",
    detail,
    action,
  ];
}
