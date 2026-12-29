import { encode, contest, sample, summarize, winner } from "./battle.js";
import { chat } from "./assistant.js";
let branch = null;
import {
  createIcons,
  Activity,
  Workflow,
  Siren,
  RotateCcw,
  Network,
  Maximize,
  ChartNoAxesCombined,
  ScrollText,
  Users,
  Split,
  Server,
  Layers,
  Database,
  Waypoints,
  TrendingUp,
  ServerOff,
  Timer,
  CircleCheck,
  Zap,
  ShieldCheck,
  Radio,
  Clock,
  TriangleAlert,
  Play,
  Pause,
  GripVertical,
} from "lucide";
const icons = {
  Activity,
  Workflow,
  Siren,
  RotateCcw,
  Network,
  Maximize,
  ChartNoAxesCombined,
  ScrollText,
  Users,
  Split,
  Server,
  Layers,
  Database,
  Waypoints,
  TrendingUp,
  ServerOff,
  Timer,
  CircleCheck,
  Zap,
  ShieldCheck,
  Radio,
  Clock,
  TriangleAlert,
  Play,
  Pause,
  GripVertical,
};
import {
  simulate,
  plan,
  capacity,
  serviceRate,
  validCustom,
  tiers,
  linked,
  hourly,
  decode,
  reachable,
} from "./engine.js";
const $ = (id) => document.getElementById(id),
  dialog = document.querySelector("dialog");
const names = [
  "Clients",
  "Load balancer",
  "API server",
  "Cache",
  "Database",
  "Gateway",
  "Message queue",
  "CDN",
  "Read replica",
  "Circuit breaker",
  "Autoscaler",
  "Function",
];
const colors = [
  "#64b4ff",
  "#b098ff",
  "#4bdbaf",
  "#ffaf54",
  "#63a3ff",
  "#e18eff",
  "#e2abff",
  "#54c9ff",
  "#79aaff",
  "#ff8361",
  "#62dab4",
  "#f7c55a",
];
const symbols = [
  "users",
  "split",
  "server",
  "layers",
  "database",
  "waypoints",
  "layers",
  "waypoints",
  "database",
  "shield-check",
  "trending-up",
  "zap",
];
const icon = (s) => `<i data-lucide="${s}"></i>`;
const badge = (k) =>
  `<span class="icon" style="--c:${colors[k]}">${icon(symbols[k])}</span>`;
const paint = () => createIcons({ icons });
const faults = [
  ["Traffic spike", "Multiply incoming requests", "trending-up"],
  ["Server crash", "Take an API server offline", "server-off"],
  ["Cache outage", "Bypass the cache layer", "layers"],
  ["Network latency", "Delay every response", "timer"],
];
const scenarios = [
  [
    "Flash sale",
    "Handle triple traffic. Scale the bottleneck before requests time out.",
  ],
  [
    "Deployment failure",
    "An API server crashed. Inspect the topology and restore capacity.",
  ],
  [
    "Cold cache",
    "Cache reads are failing. Recover the cache or scale storage.",
  ],
  ["Database blackout", "The primary is offline. Restore database access."],
  ["Severed ingress", "The load balancer lost its client route. Reconnect it."],
  [
    "Gateway overload",
    "Demand doubled behind a single gateway. Increase capacity across the stack.",
  ],
];
const designs = {
  "Web store": [0, 1, 2, 2, 3, 4],
  "Lean API": [0, 1, 2, 4],
  "Read cluster": [0, 1, 2, 2, 2, 3, 3, 4, 4],
  "Edge gateway": [0, 5, 5, 1, 2, 2, 2, 3, 3, 4],
};
let frames = [],
  archive = [],
  tour = 0,
  records = {};
try {
  records = JSON.parse(localStorage.getItem("fl.records")) || {};
} catch {}
let nodes,
  seq,
  t,
  paused,
  active,
  choice,
  level,
  mission,
  history,
  events,
  scale,
  stable,
  lost,
  elapsed,
  stats;
const add = (k, x, y) => nodes.push({ k, x, y, id: ++seq, down: false });
function reset(m = -1, design = designs["Web store"], rate = 2400) {
  branch = null;
  $("compare").hidden = true;
  frames = [];
  document.querySelectorAll(".hint").forEach((e) => e.classList.remove("hint"));
  tour = 0;
  $("coach").hidden = true;
  nodes = [];
  seq = t = stable = lost = elapsed = 0;
  paused = false;
  active = -1;
  mission = m;
  choice = m > 2 ? 0 : Math.max(m, 0);
  level = 3;
  scale = 1;
  events = [];
  history = [];
  design.forEach((k) => add(k));
  if (m === 5) add(5);
  $("traffic").value = rate;
  $("traffic").disabled = m >= 0;
  $("lab").classList.toggle("selected", m < 0);
  $("missions").classList.toggle("selected", m >= 0);
  $("title").textContent = m < 0 ? "System topology" : scenarios[m][0];
  for (let i = -59; i < 0; i++) history.push(simulate(nodes, rate, -1, 3, i));
  log("Simulation started");
  if (m === 3) {
    nodes.find((n) => n.k === 4).down = true;
    log("Primary database offline");
  } else if (m === 4) {
    nodes[1].block = [nodes[0].id];
    log("Client route lost");
  } else if (m >= 0) {
    if (m === 5) level = 2;
    inject();
  }
  panel();
  render();
}
function log(msg) {
  if (mission >= 0 && frames.length && frames.at(-1).t === t)
    frames.at(-1).events.unshift("+" + t + "s · " + msg);
  events.unshift(`+${t}s · ${msg}`);
}
function inject() {
  active = choice;
  if (active === 1 || active === 2) {
    const targets = nodes.filter((n) => n.k === active + 1 && !n.down);
    if (!targets.length) {
      active = -1;
      return show(
        "No target",
        "Add or restart a " + names[choice + 1] + " first.",
      );
    }
    targets.slice(0, choice === 1 ? 1 : undefined).forEach((n) => {
      n.down = true;
      n.fault = true;
    });
  }
  paused = false;
  log(faults[active][0] + " started");
}
function panel() {
  const r = $("right");
  if (mission >= 0) {
    r.innerHTML = `<h3>Incident response</h3><small>Challenge 0${mission + 1} / 06</small><h2>${scenarios[mission][0]}</h2><p>${scenarios[mission][1]}</p><section><h3>Recovery target</h3><p>Keep errors below 1% and p95 latency under 100 ms for 5 consecutive seconds.</p><div id="progress"></div></section><button class="primary" id="exit">Exit incident</button>`;
    $("exit").onclick = () => reset();
    return;
  }
  r.innerHTML =
    "<h3>Chaos controls</h3><small>Select a fault to inject</small>" +
    faults
      .map(
        ([a, b, c], i) =>
          `<button class="tile ${i === choice ? "chosen" : ""}" data-f="${i}"><span class="icon" style="--c:${["#ff854e", "#ff7878", "#c49aff", "#68b4ff"][i]}">${icon(c)}</span><span>${a}<small>${b}</small></span>${i === choice ? icon("circle-check") : ""}</button>`,
      )
      .join("") +
    "<section>" +
    ([0, 3].includes(choice)
      ? `<label>${choice ? "Added delay" : "Intensity"}<b id="amount"></b></label><input id="level" type="range" min="${choice ? 50 : 2}" max="${choice ? 1000 : 10}" step="${choice ? 50 : 1}" value="${level}"><label><small>${choice ? "50 ms" : "2×"}</small><small>${choice ? "1,000 ms" : "10×"}</small></label>`
      : "<small>" +
        (choice === 1
          ? "Targets the first healthy API server."
          : "Targets every healthy cache.") +
        "</small>") +
    `<button class="primary" id="inject">${icon(active < 0 ? "zap" : "shield-check")}${active < 0 ? "Inject fault" : "Stop fault"}</button></section>`;
  r.querySelectorAll("[data-f]").forEach(
    (b) =>
      (b.onclick = () => {
        if (active >= 0)
          return show(
            "Fault in progress",
            "Stop the current fault before switching.",
          );
        choice = +b.dataset.f;
        level = choice === 3 ? 250 : 3;
        panel();
      }),
  );
  if ($("level")) {
    $("level").disabled = active >= 0;
    $("level").oninput = () => {
      level = +$("level").value;
      $("amount").textContent = level + (choice ? " ms" : "×");
    };
    $("level").oninput();
  }
  $("inject").onclick = () => {
    if (active < 0) inject();
    else {
      nodes.forEach((n) => {
        if (n.fault) n.down = n.fault = false;
      });
      active = -1;
      log("Fault stopped");
    }
    panel();
    render();
  };
  paint();
}
function render() {
  const groups = tiers(nodes),
    live = reachable(nodes);
  const w = $("canvas").clientWidth,
    h = $("canvas").clientHeight;
  const width = Math.max(w, groups.length * 150),
    height = Math.max(h, Math.max(...groups.map((g) => g.length)) * 132);
  const ratio = Math.min(w / width, h / height) * scale;
  $("world").style.cssText =
    `width:${width}px;height:${height}px;transform:translate(${(w - width) / 2}px,${(h - height) / 2}px) scale(${ratio})`;
  $("zoom").textContent = Math.round(ratio * 100) + "%";
  $("total").textContent = nodes.length + " nodes";
  let paths = "",
    html = "";
  groups.forEach((g, i) =>
    g.forEach((n, j) => {
      n.left = (n.x ?? 0.12 + (0.76 * i) / (groups.length - 1)) * width;
      n.top = (n.y ?? (j + 0.5) / g.length) * height;
      const same = g.filter((a) => a.k === n.k);
      html += `<button class="node ${n.down ? "down" : ""}" id="n${n.id}" style="left:${n.left}px;top:${n.top}px"><span class="dot"></span>${badge(n.k)}<span class="nodeName">${display(n)}${!n.custom && same.length > 1 ? " " + (same.indexOf(n) + 1) : ""}</span><small></small></button>`;
      if (i)
        for (const a of groups[i - 1]) {
          if (!linked(a, n)) continue;
          const mid = (a.left + n.left) / 2,
            d = `M${a.left} ${a.top} C${mid} ${a.top} ${mid} ${n.top} ${n.left} ${n.top}`,
            off = !live.has(n) || !live.has(a);
          paths += `<path d="${d}" stroke="${off ? "#854040" : "#407e72"}" fill="none" stroke-width="1.6" stroke-dasharray="5 4"/>${off ? "" : `<circle r="3" fill="#62faca"><animateMotion dur="1.7s" repeatCount="indefinite" path="${d}"/></circle>`}`;
        }
    }),
  );
  $("edges").innerHTML = paths;
  $("nodes").innerHTML = html;
  nodes.forEach((n) => {
    const b = $("n" + n.id);
    const info = infoButton(n);
    info.classList.add("onNode");
    b.after(info);
    const position = () => {
      info.style.left = b.style.left;
      info.style.top = b.style.top;
      info.style.marginLeft = -b.offsetWidth / 2 + 4 + "px";
      info.style.marginTop = -b.offsetHeight / 2 + 4 + "px";
    };
    position();
    b.onpointerdown = (e) => {
      const x = e.clientX,
        y = e.clientY,
        rect = $("world").getBoundingClientRect();
      b.setPointerCapture(e.pointerId);
      b.onpointermove = (p) => {
        b.style.left = n.left + (p.clientX - x) / ratio + "px";
        b.style.top = n.top + (p.clientY - y) / ratio + "px";
        position();
      };
      b.onpointerup = (p) => {
        if (Math.hypot(p.clientX - x, p.clientY - y) < 5) inspect(n);
        else {
          n.x = Math.max(
            0.1,
            Math.min(0.9, (n.left * ratio + p.clientX - x) / rect.width),
          );
          n.y = Math.max(
            0.14,
            Math.min(0.86, (n.top * ratio + p.clientY - y) / rect.height),
          );
        }
        render();
      };
    };
    b.onkeydown = (e) => {
      if (e.key === "Enter") inspect(n);
    };
  });
  update(false);
  paint();
}
function show(title, body, actions = {}) {
  dialog.innerHTML = "<h2>" + title + "</h2><p>" + body + "</p>";
  for (const [key, fn] of Object.entries({ ...actions, Close: () => {} })) {
    const b = document.createElement("button");
    b.textContent = key;
    b.className = "tile";
    b.onclick = () => {
      dialog.close();
      fn();
    };
    dialog.append(b);
  }
  dialog.showModal();
}
function inspect(n) {
  const actions = {};
  const groups = tiers(nodes),
    i = groups.findIndex((g) => g.includes(n));
  if (i > 0) actions["Edit incoming routes"] = () => routes(n, groups[i - 1]);
  if (n.k)
    actions[n.down ? "Restart" : "Take offline"] = () => {
      n.down = !n.down;
      n.fault = false;
      log(display(n) + (n.down ? " offline" : " restarted"));
      render();
    };
  if (
    n.k &&
    (![1, 2, 4].includes(n.k) || nodes.filter((a) => a.k === n.k).length > 1)
  )
    actions.Remove = () => {
      nodes.splice(nodes.indexOf(n), 1);
      log(display(n) + " removed");
      render();
    };
  if (n.custom) actions["Edit component"] = () => builder(n);
  show(display(n), explanation(n), actions);
}
const metrics = [
  ["Incoming traffic", "load", "req/s", "#72acff", "radio"],
  ["Throughput", "ok", "req/s", "#47dba7", "activity"],
  ["P95 latency", "latency", "ms", "#c096ff", "clock"],
  ["Error rate", "error", "%", "#ff806c", "triangle-alert"],
];
$("charts").innerHTML = metrics
  .map(
    ([name, key, unit, c, s]) =>
      `<div class="card" style="--c:${c}"><label>${icon(s)}${name}</label><div class="value"><span id="${key}"></span> <small>${unit}</small></div><svg class="plot" viewBox="0 0 300 60" preserveAspectRatio="none" id="p${key}"></svg></div>`,
  )
  .join("");
function update(tick) {
  stats = simulate(nodes, +$("traffic").value, active, level, t);
  if (tick || history.length < 60) history.push(stats);
  else history[59] = stats;
  if (history.length > 60) history.shift();
  $("rate").textContent = (+$("traffic").value).toLocaleString() + " req/s";
  $("live").textContent = paused ? "Paused" : "Running";
  $("pause").innerHTML =
    icon(paused ? "play" : "pause") + (paused ? "Resume" : "Pause");
  if (paused) $("edges").pauseAnimations();
  else $("edges").unpauseAnimations();
  $("budget").textContent = "$" + hourly(nodes).toFixed(2) + "/h";
  const good = stats.error < 1 && stats.latency < 100;
  $("health").textContent = good
    ? "System healthy"
    : stats.error
      ? "Limited by " + names[stats.limit]
      : "High latency";
  $("health").style.color = good ? "var(--green)" : "#ff806c";
  nodes.forEach((n) => {
    const used = stats.counts.get(n);
    const el = $("n" + n.id);
    el.style.setProperty(
      "--fill",
      Math.round(
        (100 * used) / (serviceRate(n) * (n.k === 2 ? stats.multiplier : 1)),
      ) + "%",
    );
    el.style.setProperty("--accent", colors[n.k]);
    el.classList.toggle("limited", !!stats.drops[n.k]);
    el.title = "#" + n.id + " · " + used + " requests processed";
    $("n" + n.id).querySelector("small").textContent = n.down
      ? "Offline"
      : !stats.live.has(n)
        ? "Unrouted"
        : used.toLocaleString() + " rps";
  });
  for (const [, key, , c] of metrics) {
    $(key).textContent =
      key === "error" ? stats.error.toFixed(2) : stats[key].toLocaleString();
    const values = history.map((s) => s[key]),
      max = Math.max(...values, 1),
      min = Math.max(0, Math.min(...values) - max * 0.15);
    const line = values
      .map(
        (v, i) => (i * 300) / 59 + "," + (54 - (45 * (v - min)) / (max - min)),
      )
      .join(" ");
    $("p" + key).innerHTML =
      `<defs><linearGradient id="g${key}" x2="0" y2="1"><stop stop-color="${c}" stop-opacity=".3"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs><polygon points="0,60 ${line} 300,60" fill="url(#g${key})"/><polyline points="${line}" stroke="${c}" fill="none" stroke-width="1.8"/>`;
  }
  if (tour && !tick) guideStep();
  if (mission >= 0 && (tick || !frames.length)) {
    frames.push({
      t,
      active,
      level,
      choice,
      rate: +$("traffic").value,
      load: stats.load,
      ok: stats.ok,
      error: stats.error,
      latency: stats.latency,
      nodes: structuredClone(nodes),
      events: events.filter((e) => e.startsWith("+" + t + "s")),
      cost: hourly(nodes),
    });
  }
  if (mission >= 0) {
    if (tick) {
      elapsed++;
      stable = good ? stable + 1 : 0;
      lost += stats.load - stats.ok;
    }
    $("progress").innerHTML =
      `<p>Time left · ${90 - elapsed}s<br>Healthy · ${stable}/5s<br>Failed requests · ${lost.toLocaleString()}</p>`;
    if (tick && (stable >= 5 || elapsed >= 90)) {
      paused = true;
      const m = mission;
      archive = frames;
      const score =
        stable >= 5
          ? Math.max(
              0,
              1000 - elapsed * 5 - Math.floor(lost / 500) - nodes.length * 10,
            )
          : 0;
      const best = score > (records[m]?.score ?? -1) && stable >= 5;
      if (stable >= 5) {
        records[m] = {
          score: Math.max(score, records[m]?.score || 0),
          time: Math.min(elapsed, records[m]?.time || Infinity),
        };
        try {
          localStorage.setItem("fl.records", JSON.stringify(records));
        } catch {}
      }
      mission = -1;
      $("missions").classList.remove("selected");
      $("lab").classList.add("selected");
      $("title").textContent = "System topology";
      dialog.close();
      const report = [
        scenarios[m][0],
        stable >= 5 ? "Recovered" : "Timeout",
        elapsed + "s elapsed",
        lost + " failed requests",
        "End cost $" + hourly(nodes).toFixed(2) + "/h",
        [
          "Demand tripled. Scale both compute and storage before a surge.",
          "An API instance failed. Keep spare compute capacity.",
          "Cache loss overwhelmed storage. Add cache redundancy.",
          "The primary went offline. Provide a standby database.",
          "Ingress lost its route. Monitor route reachability.",
          "A single gateway saturated. Scale ingress and downstream capacity together.",
        ][m],
        ...events.slice().reverse(),
      ].join("\n");
      show(
        stable >= 5 ? "Incident resolved" : "Time expired",
        `Score ${score} / 1000 ${best ? "★ Personal best" : ""}<br>${elapsed}s elapsed · ${lost.toLocaleString()} failed requests<br>${events.join("<br>")}`,
        {
          Postmortem: () => review(report),
          "Replay incident": replay,
          Retry: () => reset(m),
          "Next incident": () => reset((m + 1) % scenarios.length),
        },
      );
      $("traffic").disabled = false;
      panel();
      update(false);
    }
  }
  paint();
}
function insert(k, x, y, custom) {
  if (nodes.length >= 16)
    return show("Canvas full", "Remove a component to free a slot.");
  add(k, x, y);
  if (custom) nodes.at(-1).custom = { ...custom };
  log(display(nodes.at(-1)) + " added");
  render();
}
let presets = [];
try {
  presets = JSON.parse(localStorage.getItem("fl.custom") || "[]").filter(
    (n) =>
      Number.isInteger(n.k) &&
      n.k > 0 &&
      n.k < names.length &&
      validCustom(n.custom),
  );
} catch {}
for (const k of names.keys())
  if (k) libraryItem({ k }, $(k < 6 ? "library" : "extras"));
refreshCustom();
$("createCustom").onclick = () => builder();
$("canvas").ondragover = (e) => e.preventDefault();
$("canvas").ondrop = (e) => {
  e.preventDefault();
  const data = e.dataTransfer.getData("text/plain"),
    preset = data.startsWith("preset:") ? presets[Number(data.slice(7))] : null,
    k = preset?.k ?? +data,
    r = $("world").getBoundingClientRect();
  if (Number.isInteger(k) && k > 0 && k < names.length)
    insert(
      k,
      Math.min(0.9, Math.max(0.1, (e.clientX - r.left) / r.width)),
      Math.min(0.85, Math.max(0.15, (e.clientY - r.top) / r.height)),
      preset?.custom,
    );
};
$("layout").onclick = () => {
  nodes.forEach((n) => {
    delete n.x;
    delete n.y;
  });
  scale = 1;
  render();
};
$("minus").onclick = () => {
  scale = Math.max(0.5, scale - 0.1);
  render();
};
$("plus").onclick = () => {
  scale = Math.min(1.5, scale + 0.1);
  render();
};
$("fit").onclick = () => {
  scale = 1;
  render();
};
$("pause").onclick = () => {
  paused = !paused;
  update(false);
};
$("traffic").oninput = () => update(false);
$("logs").onclick = () => show("Event log", events.join("<br>"));
$("reset").onclick = () => reset(mission);
$("lab").onclick = () => {
  if (branch || mission >= 0 || $("missions").classList.contains("selected"))
    reset();
};
$("missions").onclick = () =>
  show(
    "Choose an incident",
    "Each challenge starts with a fresh topology and a 90-second clock.",
    {
      ...Object.fromEntries(scenarios.map(([s], i) => [s, () => reset(i)])),
      "Share a challenge": challenge,
    },
  );
window.onresize = render;
reset();
if (location.hash.startsWith("#lab=")) restore(location.hash.slice(5));
setInterval(() => {
  if (!paused && $("welcome").hidden && !$("hintBox").open) {
    t++;
    update(true);
  }
}, 1000);
function routes(n, parents) {
  const buttons = {};
  for (const a of parents) {
    const on = linked(a, n);
    buttons[(on ? "Disconnect " : "Connect ") + label(a) + " #" + a.id] =
      () => {
        n.block = on
          ? [...(n.block || []), a.id]
          : n.block.filter((id) => id !== a.id);
        log((on ? "Disconnected " : "Connected ") + a.id + " → " + n.id);
        render();
        routes(n, parents);
      };
  }
  show(
    display(n) + " #" + n.id,
    "Toggle upstream connections. Unreachable instances contribute no capacity.",
    buttons,
  );
}
$("budget").onclick = () =>
  show(
    "Illustrative cost",
    "$" +
      (730 * hourly(nodes)).toFixed(2) +
      " per 730 hours, including offline nodes.<br>" +
      nodes
        .filter((n) => n.k)
        .map(
          (n) =>
            display(n) + " #" + n.id + " · $" + hourly([n]).toFixed(2) + "/h",
        )
        .join("<br>"),
  );
function restore(code) {
  try {
    const data = decode(code);
    reset();
    nodes = data.nodes;
    seq = Math.max(...nodes.map((n) => n.id));
    $("traffic").value = data.rate;
    history = Array.from({ length: 59 }, (_, i) =>
      simulate(nodes, data.rate, -1, 3, i - 59),
    );
    log("Loaded design");
    render();
  } catch {
    show("Invalid design", "Check your share link.");
  }
}
$("projects").onclick = () => {
  const code = encode(
    nodes.map((n) => ({
      ...n,
      down: n.down && !n.fault,
      block: n.block?.filter((id) => nodes.some((a) => a.id === id)),
    })),
    +$("traffic").value,
  );
  const url = location.href.split("#")[0] + "#lab=" + code;
  const actions = {
    "Copy link": async () => {
      try {
        await navigator.clipboard.writeText(url);
        log("Link copied");
        show("Link copied", "Open it in a new tab to replay the design.");
      } catch {
        show("Copy link", "<textarea readonly></textarea>");
        dialog.querySelector("textarea").value = url;
      }
    },
  };
  for (let i = 1; i <= 3; i++) {
    const key = "faultline." + i;
    actions["Save to slot " + i] = () => {
      try {
        localStorage.setItem(key, code);
        show("Saved", "Stored in slot " + i + " on this browser.");
      } catch {
        show("Storage unavailable", "Use Copy link instead.");
      }
    };
    try {
      const saved = localStorage.getItem(key);
      if (saved) actions["Load slot " + i] = () => restore(saved);
    } catch {}
  }
  show(
    "Save & share",
    "Designs include routes, positions and base traffic. Active faults and timers are excluded. Loading replaces the current lab.",
    actions,
  );
};
$("terminal").onclick = () => {
  show(
    "Operations terminal",
    "Simulated commands only. Try status, logs, restart 3 or scale api 4.",
  );
  const out = document.createElement("pre"),
    input = document.createElement("input");
  input.placeholder = "› status";
  input.autocomplete = "off";
  dialog.querySelector("button").before(out, input);
  function command(value) {
    const [op, arg, num] = value.trim().toLowerCase().split(/\s+/);
    const n = nodes.find((a) => a.id === +arg);
    const k = ["", "lb", "api", "cache", "db", "gateway"].indexOf(arg);
    if (op === "logs") return events.join("\n");
    if (op === "restart" && n?.k) {
      n.down = n.fault = false;
      log("Restarted #" + n.id);
      render();
    } else if (op === "scale" && k > 0 && /^[1-9]$/.test(num)) {
      const diff = +num - nodes.filter((a) => a.k === k).length;
      if (diff <= 0 || nodes.length + diff > 16)
        return "Increase replica count within the 16-node limit.";
      for (let i = 0; i < diff; i++) insert(k);
    } else if (op !== "status")
      return "status | logs | restart ID | scale lb/api/cache/db/gateway TOTAL";
    return (
      stats.ok +
      "/" +
      stats.load +
      " rps · " +
      stats.error.toFixed(1) +
      "% errors\n" +
      nodes
        .map(
          (a) =>
            "#" +
            a.id +
            " " +
            label(a) +
            " · " +
            (a.down ? "offline" : stats.live.has(a) ? "ready" : "unrouted"),
        )
        .join("\n")
    );
  }
  out.textContent = command("status");
  input.onkeydown = (e) => {
    if (e.key === "Enter") {
      out.textContent = command(input.value);
      input.value = "";
    }
  };
  input.focus();
};
function review(report) {
  show("Incident postmortem", "<pre></pre><div id='analysis'></div>");
  dialog.querySelector("pre").textContent = report;
  const ai = document.createElement("button");
  ai.className = "tile";
  ai.textContent = "Analyze with on-device AI";
  dialog.querySelector("button").before(ai);
  ai.onclick = async () => {
    const result = $("analysis");
    ai.disabled = true;
    result.textContent = "Checking local model…";
    let model;
    try {
      if (
        !window.LanguageModel ||
        (await LanguageModel.availability()) !== "available"
      )
        throw Error();
      model = await LanguageModel.create();
      result.textContent = await model.prompt(
        "As an SRE, use only this simulated incident record. Explain impact, actions and one prevention step in under 90 words. " +
          report,
      );
    } catch {
      result.textContent =
        "Local AI unavailable. The simulation report above is complete.";
    } finally {
      model?.destroy();
    }
  };
  const download = document.createElement("a");
  download.textContent = "Download report";
  download.download = "incident.txt";
  download.className = "tile";
  download.onclick = () =>
    (download.href =
      "data:text/plain;charset=utf-8," +
      encodeURIComponent(report + "\n" + $("analysis").textContent));
  ai.after(download);
}

$("templates").onclick = () =>
  show(
    "Architecture templates",
    "Load a fresh sandbox. This replaces the current workspace.",
    Object.fromEntries(
      Object.entries(designs).map(([label, d], i) => [
        label +
          " · " +
          d.length +
          " nodes · $" +
          hourly(d.map((k) => ({ k }))).toFixed(2) +
          "/h",
        () => reset(-1, d, [2400, 900, 4200, 4500][i]),
      ]),
    ),
  );
$("records").onclick = () => {
  const wins = Object.values(records);
  show(
    "Personal records",
    "Saved on this device.<br>" +
      scenarios
        .map(
          ([name], i) =>
            `<div class="result">${name}<b>${records[i] ? Number(records[i].score) + " pts · " + Number(records[i].time) + "s" : "—"}</b></div>`,
        )
        .join("") +
      "<h3>Achievements</h3>" +
      [
        [wins.length, "First recovery"],
        [wins.some((x) => x.time <= 15), "Rapid response · 15s or less"],
        [wins.some((x) => x.score >= 850), "Precision · 850 points"],
        [wins.length === 6, "All six incidents"],
      ]
        .map(
          ([yes, name]) =>
            `<div class="result">${name}<b>${yes ? "★ Earned" : "Locked"}</b></div>`,
        )
        .join(""),
  );
};
$("guide").onclick = () =>
  show(
    "Learn by doing",
    "Start a fresh sandbox and repair a traffic spike in three steps.",
    {
      "Start tour": () => {
        reset();
        tour = 1;
        guideStep();
      },
    },
  );
function guideStep() {
  const coach = $("coach");
  coach.hidden = false;
  if (tour === 1 && active === 0) tour = 2;
  if (tour === 2 && nodes.filter((n) => n.k === 2 && !n.down).length >= 5)
    tour = 3;
  if (
    tour === 3 &&
    stats.error < 1 &&
    active === 0 &&
    nodes.filter((n) => n.k === 3 && !n.down).length >= 3
  )
    tour = 4;
  coach.innerHTML =
    "<b>" +
    [
      "",
      "1 / 3 · Inject a 3× traffic spike",
      "2 / 3 · Add three API servers",
      "3 / 3 · Add two caches",
      "✓ Recovery complete",
    ][tour] +
    "</b> " +
    [
      "",
      "Select Traffic spike and press Inject fault.",
      "Click API server until five are online. Watch the database.",
      "Click Cache until three are online. Watch the error rate.",
      "Compare incoming traffic with throughput. Try an incident next.",
    ][tour] +
    "<button>End tour</button>";
  coach.querySelector("button").onclick = () => {
    tour = 0;
    coach.hidden = true;
    document
      .querySelectorAll(".hint")
      .forEach((e) => e.classList.remove("hint"));
  };
  document.querySelectorAll(".hint").forEach((e) => e.classList.remove("hint"));
  [
    null,
    $("inject"),
    $("library").children[1].firstChild,
    $("library").children[2].firstChild,
    $("missions"),
  ][tour]?.classList.add("hint");
}
$("commander").onclick = () => {
  const p = plan(nodes, +$("traffic").value, active, level, t);
  const steps = p.actions.map((a) =>
    a.id ? "Restore #" + a.id + " and its routes" : "Add " + names[a.k],
  );
  if (active === 3) steps.push("Stop the network delay fault");
  const summary = `At +${t}s, ${stats.load - stats.ok} of ${stats.load} requests failed. ${stats.queued} queue waits. P95 ${stats.latency} ms. ${stats.drops
    .map((d, k) => (d ? names[k] + ": " + d + " drops" : ""))
    .filter(Boolean)
    .join(", ")}`;
  show(
    "Incident commander",
    summary +
      "<section><h3>Local recovery planner</h3><p>" +
      (steps.length
        ? steps.join("<br>")
        : stats.error
          ? "Inspect blocked routes or free node slots."
          : "No intervention needed.") +
      "</p>Projected errors <b>" +
      p.result.error.toFixed(2) +
      "%</b> · $" +
      hourly(p.state).toFixed(2) +
      '/h<br><small>Search uses the current traffic sample. No changes applied.</small></section><div id="brief"></div>',
  );
  chat($("brief"), () => {
    const now = plan(nodes, +$("traffic").value, active, level, t);
    const actions = now.actions.map((a) =>
      a.id ? "Restore #" + a.id + " and routes" : "Add " + names[a.k],
    );
    if (active === 3) actions.push("Stop network delay");
    const failed = nodes
      .filter((n) => n.down)
      .map((n) => label(n) + " #" + n.id);
    return {
      facts:
        "At " +
        t +
        "s, " +
        stats.load +
        " requests, " +
        stats.error.toFixed(2) +
        "% errors, p95 " +
        stats.latency +
        " ms. " +
        (stats.error ? "Most drops at " + names[stats.limit] + ". " : "") +
        (active >= 0 ? faults[active][0] + ". " : "") +
        "Offline: " +
        (failed.join(", ") || "none") +
        ".",
      repair:
        actions.join(". ") ||
        (stats.error
          ? "Check routes and free node slots."
          : "No recovery action needed."),
      cost:
        "Current $" +
        hourly(nodes).toFixed(2) +
        "/h. Projected $" +
        hourly(now.state).toFixed(2) +
        "/h.",
      lesson:
        "Your last actions: " +
        events.slice(0, 4).join(", ") +
        ". " +
        lost +
        " failures in " +
        elapsed +
        "s. " +
        (stats.error
          ? "Address " +
            names[stats.limit] +
            " drops first, then measure again."
          : "Check whether you can sustain recovery at a lower cost."),
    };
  });
};
$("replay").onclick = replay;
function replay() {
  const list = structuredClone(mission >= 0 ? frames : archive);
  if (!list.length)
    return show("Incident replay", "Start an incident to record its timeline.");
  show(
    "Incident replay",
    '<div id="scene"></div><div id="strip"></div><input aria-label="Replay second" id="seek" type="range" min="0" max="' +
      (list.length - 1) +
      '" value="0"><div id="readout"></div><button id="playback">Play</button>',
  );
  const fork = document.createElement("button");
  fork.className = "tile";
  fork.id = "fork";
  fork.textContent = "Branch from this second";
  $("playback").after(fork);
  fork.onclick = () => {
    stop();
    dialog.close();
    const i = +seek.value,
      f = list[i];
    reset();
    archive = list;
    branch = { list, i };
    nodes = structuredClone(f.nodes);
    seq = Math.max(...nodes.map((n) => n.id));
    t = f.t;
    active = f.active;
    level = f.level;
    choice = f.choice;
    $("traffic").value = f.rate;
    $("traffic").disabled = true;
    paused = true;
    history = Array.from(
      { length: 59 },
      (_, j) => list[Math.max(0, i - 59 + j)],
    );
    events = [];
    log("Branched from incident");
    $("title").textContent = "Branch +" + t + "s";
    $("compare").hidden = false;
    panel();
    render();
  };
  const seek = $("seek"),
    play = $("playback");
  $("strip").innerHTML = list
    .map(
      (f, i) =>
        `<button title="+${i}s" style="height:${5 + f.error * 0.4}px;background:${f.error >= 1 ? "#ff825b" : "#48dcb0"}"></button>`,
    )
    .join("");
  Array.from($("strip").children).forEach(
    (el, i) =>
      (el.onclick = () => {
        seek.value = i;
        draw();
      }),
  );
  function draw() {
    const f = list[+seek.value],
      live = reachable(f.nodes);
    $("scene").innerHTML = tiers(f.nodes)
      .map(
        (g) =>
          "<div>" +
          g
            .map(
              (n) =>
                `<small style="color:${live.has(n) ? colors[n.k] : "#ff726c"}">${display(n)} #${n.id} ${live.has(n) ? "" : "×"}</small>`,
            )
            .join("") +
          "</div>",
      )
      .join("");
    $("readout").innerHTML =
      `<b>+${f.t}s · ${f.error.toFixed(1)}% errors</b><p>${f.ok}/${f.load} rps · P95 ${f.latency} ms · $${f.cost.toFixed(2)}/h<br>${f.events.join("<br>")}</p>`;
  }
  let timer;
  function stop() {
    clearInterval(timer);
    timer = null;
    play.textContent = "Play";
  }
  play.onclick = () => {
    if (timer) return stop();
    if (+seek.value === list.length - 1) seek.value = 0;
    draw();
    play.textContent = "Pause";
    timer = setInterval(() => {
      if (!play.isConnected || !dialog.open) return stop();
      seek.value = +seek.value + 1;
      draw();
      if (+seek.value === list.length - 1) stop();
    }, 650);
  };
  seek.oninput = draw;
  dialog.addEventListener(
    "close",
    () => {
      if (!dialog.open || !play.isConnected) stop();
    },
    { once: true },
  );
  draw();
}

function fleet(list) {
  return list.map((k, i) => ({ id: i + 1, k }));
}
function shareLink(hash) {
  const link = location.href.split("#")[0] + "#" + hash;
  show(
    "Share link",
    '<textarea id="shareURL" readonly></textarea><button id="copyURL">Copy link</button>',
  );
  $("shareURL").value = link;
  $("copyURL").onclick = async () => {
    try {
      await navigator.clipboard.writeText(link);
      $("copyURL").textContent = "Copied";
    } catch {
      $("shareURL").select();
    }
  };
}
function challenge() {
  show(
    "Share a challenge",
    "Send a timed drill with the same starting conditions.",
    Object.fromEntries(
      scenarios.map(([name], i) => [name, () => shareLink("drill=" + i)]),
    ),
  );
}
function duel() {
  const choices = { "Current design": structuredClone(nodes) };
  for (const [name, ids] of Object.entries(designs)) choices[name] = fleet(ids);
  for (let i = 1; i <= 3; i++)
    try {
      choices["Saved " + i] = decode(
        localStorage.getItem("faultline." + i),
      ).nodes;
    } catch {}
  const options = Object.keys(choices)
    .map((name) => "<option>" + name + "</option>")
    .join("");
  show(
    "Architecture battle",
    '<label>A<select id="left">' +
      options +
      '</select></label><label>B<select id="rightFleet">' +
      options +
      '</select></label><label>Fault<select id="failure">' +
      faults.map(([f]) => "<option>" + f + "</option>").join("") +
      "</select></label>Both designs receive the same " +
      $("traffic").value +
      " req/s baseline. The fault runs from seconds 3 through 9.",
    {
      "Run battle": () => {
        const a = choices[$("left").value],
          b = choices[$("rightFleet").value],
          fault = $("failure").selectedIndex,
          rate = +$("traffic").value;
        runBattle(a, b, fault, rate);
      },
    },
  );
  $("rightFleet").value = "Read cluster";
}
function runBattle(a, b, fault, rate) {
  const sides = [a, b],
    rows = [[], []];
  show(
    "Architecture battle",
    "<small>" +
      faults[fault][0] +
      " · " +
      rate +
      ' req/s baseline</small><div id="clock"></div><div id="versus"></div><h2 id="verdict"></h2><div id="report"></div>',
  );
  const clock = $("clock");
  function step() {
    if (!clock.isConnected || !dialog.open) return;
    const i = rows[0].length;
    sides.forEach((side, j) => rows[j].push(sample(side, rate, fault, i)));
    const scores = rows.map((r, j) => summarize(sides[j], r));
    clock.textContent =
      (i < 3 ? "Warm-up" : i < 10 ? "Fault active" : "Recovery") +
      " · " +
      (i + 1) +
      " / 12";
    $("versus").innerHTML = scores
      .map(
        (s, j) =>
          "<div><b>" +
          ["A", "B"][j] +
          " · " +
          sides[j].length +
          " nodes</b><p>" +
          Array.from(new Set(sides[j].map(display)))
            .map((name) => {
              const count = sides[j].filter((n) => display(n) === name).length;
              return count ? count + " " + name : "";
            })
            .filter(Boolean)
            .join(" · ") +
          '</p><div class="bars">' +
          rows[j]
            .map(
              (r) =>
                '<span style="height:' +
                Math.max(3, 100 - r.error) +
                "%;background:" +
                (r.error > 1 ? "#ff7946" : "#49dbaa") +
                '"></span>',
            )
            .join("") +
          "</div><h2>" +
          s.error.toFixed(2) +
          "% errors</h2><p>" +
          s.ok.toLocaleString() +
          " served<br>" +
          s.latency.toFixed(1) +
          " ms mean p95<br>$" +
          s.cost.toFixed(2) +
          "/h<br>" +
          (s.cost ? Math.round(s.efficiency).toLocaleString() : "—") +
          " rps per $/h</p></div>",
      )
      .join("");
    if (i < 11) return setTimeout(step, 300);
    $("verdict").textContent = winner(...scores);
    $("report").innerHTML =
      '<p>Most requests served wins. Lower mean p95 breaks ties, followed by hourly cost.</p><button id="sendReport">Share reproducible report</button>';
    $("sendReport").onclick = () => {
      dialog.close();
      shareLink(
        "battle=" +
          btoa(JSON.stringify([encode(a, rate), encode(b, rate), fault])),
      );
    };
  }
  step();
}
$("battle").onclick = duel;
$("compare").onclick = () => {
  const { list, i } = branch,
    original = list.slice(i);
  const replayed = original.map((f) =>
    simulate(nodes, f.rate, f.active, f.level, f.t),
  );
  const loss = (rows) => rows.reduce((s, r) => s + r.load - r.ok, 0);
  const delta = loss(original) - loss(replayed);
  show(
    "Alternate outcome",
    `Seconds ${list[i].t}–${list.at(-1).t}. Your edited design stays fixed under the original traffic and fault schedule. The original includes recorded repairs.<div class="result">Original failures <b>${loss(original)}</b></div><div class="result">Branch failures <b>${loss(replayed)}</b></div><p>${Math.abs(delta)} ${delta >= 0 ? "fewer" : "more"} failed requests. Original ending cost $${list.at(-1).cost.toFixed(2)}/h · Branch $${hourly(nodes).toFixed(2)}/h.</p>`,
    { "Reopen recording": replay },
  );
};
let scaled = false;
function preview() {
  const rate = +$("previewRate").value;
  const s = simulate(
    fleet(scaled ? [0, 1, 2, 2, 2, 2, 2, 3, 3, 3, 4] : designs["Web store"]),
    rate,
    -1,
    3,
    0,
  );
  $("demand").textContent = rate.toLocaleString() + " req/s";
  $("demoNodes").textContent = scaled
    ? "5 APIs → 3 caches → 1 database"
    : "2 APIs → 1 cache → 1 database";
  $("previewStats").innerHTML =
    '<h2 style="color:' +
    (s.error ? "#ff9565" : "#49dbaa") +
    '">' +
    s.error.toFixed(1) +
    "% errors</h2><p>" +
    s.ok +
    " completed · " +
    s.latency +
    " ms p95</p>";
  $("upgrade").textContent = scaled ? "Restore baseline" : "Scale the system";
}
$("previewRate").oninput = preview;
$("upgrade").onclick = () => {
  scaled = !scaled;
  preview();
};
$("home").onclick = () => {
  $("welcome").hidden = false;
  preview();
};
$("home").onkeydown = (e) => {
  if (e.key === "Enter") $("home").click();
};
$("enter").onclick = () => {
  $("welcome").hidden = true;
  try {
    sessionStorage.setItem("started", "1");
  } catch {}
};
$("drill").onclick = () => {
  $("enter").click();
  reset(0);
};
function route() {
  const hash = location.hash;
  if (hash) $("welcome").hidden = true;
  if (/^#drill=[0-5]$/.test(hash)) {
    const i = Number(hash.at(-1));
    show(scenarios[i][0], scenarios[i][1] + " You have 90 simulated seconds.", {
      "Start challenge": () => reset(i),
    });
  } else if (hash.startsWith("#battle=")) {
    try {
      runBattle(...contest(hash.slice(8)));
    } catch {
      show("Invalid battle", "Check your report link.");
    }
  } else if (!hash) {
    try {
      if (!sessionStorage.getItem("started")) $("home").click();
    } catch {
      $("home").click();
    }
  }
}
route();
window.onhashchange = () => {
  dialog.close();
  if (location.hash.startsWith("#lab=")) restore(location.hash.slice(5));
  route();
};

function label(n) {
  return n.custom?.name ?? names[n.k];
}
function escaped(text) {
  const span = document.createElement("span");
  span.textContent = text;
  return span.innerHTML;
}
function display(n) {
  return escaped(label(n));
}
function purpose(k) {
  return [
    "Generates the requests entering your architecture. Change the traffic slider to see how rising demand affects errors and latency.",
    "Distributes incoming requests across reachable downstream instances in round-robin order. Add a second balancer if this tier saturates.",
    "Runs application logic and sends reads to cache or storage. Add workers when API requests queue or drop.",
    "Serves repeated reads without querying storage each time. One cache handles two in three reads. Each worker still needs a live database route.",
    "Stores application data and answers reads that miss the cache. A replica can share the load or take over when the primary fails.",
    "Acts as the entry point before load balancing. Every request that misses the CDN passes through this tier, so a single gateway can limit throughput.",
    "Buffers traffic ahead of compute. Workers can wait up to 65 ms instead of 12 ms before dropping a request. Watch the trade-off in p95 latency.",
    "A content delivery network serves alternating requests at the edge. Those hits skip the rest of the system and reduce backend load.",
    "Provides an extra copy of the database for reads. It shares requests with the primary and can keep reads available during a primary outage.",
    "Stops sending work downstream when storage is offline or after 50 API or storage drops in one second. The breaker resets for the next second.",
    "Increases API worker capacity up to three times based on demand. The simulator charges a flat scaling fee instead of billing extra replicas.",
    "Runs short tasks alongside API servers. Each simulated second includes an 8 ms startup delay for the first request.",
  ][k];
}
function explanation(n) {
  const c = n.custom;
  return (
    (c
      ? "<b>Based on " +
        names[n.k] +
        "</b><p>" +
        escaped(c.description) +
        "</p>"
      : "") +
    purpose(n.k) +
    (n.k
      ? '<div class="result">Base capacity<b>' +
        serviceRate(n).toLocaleString() +
        ' req/s</b></div><div class="result">Added delay<b>' +
        (c?.ms || 0) +
        ' ms</b></div><div class="result">Estimated cost<b>$' +
        hourly([n]).toFixed(2) +
        "/h</b></div>"
      : "")
  );
}
function infoButton(n) {
  const b = document.createElement("button");
  b.className = "info";
  b.textContent = "i";
  b.title = "About " + label(n);
  b.setAttribute("aria-label", b.title);
  b.onclick = () => {
    const actions = {};
    if (n.id && n.custom) actions["Edit component"] = () => builder(n);
    if (presets.includes(n)) {
      actions["Edit preset"] = () => builder(n);
      actions["Remove from library"] = () => {
        presets.splice(presets.indexOf(n), 1);
        refreshCustom();
      };
    }
    show(display(n), explanation(n), actions);
  };
  return b;
}
function libraryItem(n, parent) {
  const row = document.createElement("div"),
    b = document.createElement("button");
  row.className = "libraryRow";
  b.className = "tile";
  b.draggable = true;
  b.innerHTML = badge(n.k) + "<span>" + display(n) + "</span>";
  b.title = "Add " + label(n);
  b.onclick = () => insert(n.k, undefined, undefined, n.custom);
  b.ondragstart = (e) =>
    e.dataTransfer.setData(
      "text/plain",
      n.custom ? "preset:" + presets.indexOf(n) : String(n.k),
    );
  row.append(b, infoButton(n));
  parent.append(row);
}
function refreshCustom() {
  $("customList").replaceChildren();
  presets.forEach((n) => libraryItem(n, $("customList")));
  try {
    localStorage.setItem("fl.custom", JSON.stringify(presets));
  } catch {}
  paint();
}
function builder(existing) {
  const editingPreset = existing && !existing.id;
  show(
    existing ? "Edit " + display(existing) : "Custom component",
    "<small>" +
      (existing
        ? editingPreset
          ? "Changes apply to future instances only."
          : "Changes apply to this instance only."
        : "Save a reusable component on this device and add it to the canvas.") +
      "</small>",
  );
  const form = document.createElement("form");
  form.id = "builder";
  form.innerHTML = `<label>Name<input required maxlength="28" name="title" placeholder="Payment API"></label><label>Based on<select name="role">${names
    .slice(1)
    .map((s, i) => '<option value="' + (i + 1) + '">' + s + "</option>")
    .join(
      "",
    )}</select></label><small id="roleHelp"></small><label>Description<textarea name="description" maxlength="180" rows="2" placeholder="What does this service do?"></textarea></label><label>Capacity (req/s)<input required name="rps" type="number" min="10" max="100000"></label><label>Added delay (ms)<input required name="ms" type="number" min="0" max="500" value="0"></label><label>Hourly cost ($)<input required name="price" type="number" step="0.01" min="0" max="1000"></label><button class="primary">${existing ? "Save changes" : "Save and add"}</button>`;
  dialog.querySelector("button").before(form);
  const f = form.elements;
  const role = f.namedItem("role"),
    title = f.namedItem("title");
  role.value = existing?.k ?? 2;
  role.disabled = !!existing;
  role.onchange = () => {
    const k = +role.value;
    $("roleHelp").textContent = purpose(k);
    f.rps.value = capacity[k];
    f.price.value = hourly([{ k }]).toFixed(2);
  };
  role.onchange();
  if (existing) {
    const c = existing.custom;
    title.value = c.name;
    f.description.value = c.description;
    f.rps.value = c.rps;
    f.ms.value = c.ms;
    f.price.value = (c.cents / 100).toFixed(2);
  }
  title.oninput = () => title.setCustomValidity("");
  form.onsubmit = (e) => {
    e.preventDefault();
    const k = +role.value,
      custom = {
        name: title.value.trim(),
        description: f.description.value.trim(),
        ms: +f.ms.value,
        rps: +f.rps.value,
        cents: Math.round(100 * f.price.value),
      };
    if (
      !validCustom(custom) ||
      ((!existing || editingPreset) &&
        presets.some(
          (n) =>
            n !== existing &&
            n.custom.name.toLowerCase() === custom.name.toLowerCase(),
        ))
    ) {
      title.setCustomValidity("Enter a unique component name.");
      title.reportValidity();
      return;
    }
    dialog.close();
    if (existing) {
      existing.custom = custom;
      if (editingPreset) refreshCustom();
      else {
        log(display(existing) + " updated");
        render();
      }
    } else {
      presets.push({ k, custom });
      refreshCustom();
      if (nodes.length >= 16)
        show("Saved to library", "Remove a node before adding this component.");
      else insert(k, undefined, undefined, custom);
    }
  };
  title.focus();
}

import { hints } from "./hints.js";
$("hint").onclick = () => {
  const clues = hints(nodes, stats, active, mission, names);
  let i = 0;
  function draw() {
    $("hintStep").textContent = "HINT " + (i + 1) + " / " + clues.length;
    $("hintHeading").textContent = [
      "What to check",
      "What’s happening",
      "What to try",
    ][i];
    $("hintText").textContent = clues[i];
    $("nextHint").hidden = i === clues.length - 1;
    if ($("nextHint").hidden) $("dismissHint").focus();
  }
  $("nextHint").onclick = () => {
    i++;
    draw();
  };
  $("dismissHint").onclick = () => $("hintBox").close();
  draw();
  $("hintBox").showModal();
};
