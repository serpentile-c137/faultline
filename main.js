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
];
const colors = [
  "#64b4ff",
  "#b098ff",
  "#4bdbaf",
  "#ffaf54",
  "#63a3ff",
  "#e18eff",
];
const symbols = ["users", "split", "server", "layers", "database", "waypoints"];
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
];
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
function reset(m = -1) {
  nodes = [];
  seq = t = stable = lost = elapsed = 0;
  paused = false;
  active = -1;
  mission = m;
  choice = Math.max(m, 0);
  level = 3;
  scale = 1;
  events = [];
  history = [];
  [0, 1, 2, 2, 3, 4].forEach((k) => add(k));
  $("traffic").value = 2400;
  $("traffic").disabled = m >= 0;
  $("lab").classList.toggle("selected", m < 0);
  $("missions").classList.toggle("selected", m >= 0);
  $("title").textContent = m < 0 ? "System topology" : scenarios[m][0];
  for (let i = -59; i < 0; i++) history.push(simulate(nodes, 2400, -1, 3, i));
  log("Simulation started");
  if (m >= 0) inject();
  panel();
  render();
}
function log(msg) {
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
    r.innerHTML = `<h3>Incident response</h3><small>Challenge 0${mission + 1} / 03</small><h2>${scenarios[mission][0]}</h2><p>${scenarios[mission][1]}</p><section><h3>Recovery target</h3><p>Keep errors below 1% and latency under 100 ms for 5 consecutive seconds.</p><div id="progress"></div></section><button class="primary" id="exit">Exit incident</button>`;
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
      html += `<button class="node ${n.down ? "down" : ""}" id="n${n.id}" style="left:${n.left}px;top:${n.top}px"><span class="dot"></span>${badge(n.k)}${names[n.k]}${same.length > 1 ? " " + (same.indexOf(n) + 1) : ""}<small></small></button>`;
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
    b.onpointerdown = (e) => {
      const x = e.clientX,
        y = e.clientY,
        rect = $("world").getBoundingClientRect();
      b.setPointerCapture(e.pointerId);
      b.onpointermove = (p) => {
        b.style.left = n.left + (p.clientX - x) / ratio + "px";
        b.style.top = n.top + (p.clientY - y) / ratio + "px";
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
      log(names[n.k] + (n.down ? " offline" : " restarted"));
      render();
    };
  if (
    n.k &&
    (![1, 2, 4].includes(n.k) || nodes.filter((a) => a.k === n.k).length > 1)
  )
    actions.Remove = () => {
      nodes.splice(nodes.indexOf(n), 1);
      log(names[n.k] + " removed");
      render();
    };
  show(
    names[n.k],
    [
      "Adjust requests per second with the traffic slider.",
      "Routes up to 9,000 requests/s per instance.",
      "Processes 1,800 requests/s per instance.",
      "Each live cache adds twice the base database capacity to effective throughput.",
      "Handles 1,200 requests/s before caching.",
      "Optional upstream tier. Handles 4,000 requests/s per gateway.",
    ][n.k],
    actions,
  );
}
const metrics = [
  ["Incoming traffic", "load", "req/s", "#72acff", "radio"],
  ["Throughput", "ok", "req/s", "#47dba7", "activity"],
  ["Latency", "latency", "ms", "#c096ff", "clock"],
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
    const count = nodes.filter((a) => a.k === n.k && stats.live.has(a)).length;
    $("n" + n.id).querySelector("small").textContent = n.down
      ? "Offline"
      : !stats.live.has(n)
        ? "Unrouted"
        : Math.round((n.k ? stats.ok : stats.load) / count).toLocaleString() +
          " rps";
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
        ][m],
        ...events.slice().reverse(),
      ].join("\n");
      show(
        stable >= 5 ? "Incident resolved" : "Time expired",
        `Score ${stable >= 5 ? Math.max(0, 1000 - elapsed * 5 - Math.floor(lost / 500) - nodes.length * 10) : 0} / 1000<br>${elapsed}s elapsed · ${lost.toLocaleString()} failed requests<br>${events.join("<br>")}`,
        {
          Postmortem: () => review(report),
          Retry: () => reset(m),
          "Next incident": () => reset((m + 1) % 3),
        },
      );
      $("traffic").disabled = false;
      panel();
      update(false);
    }
  }
  paint();
}
function insert(k, x, y) {
  if (nodes.length >= 16)
    return show("Canvas full", "Remove a component to free a slot.");
  add(k, x, y);
  log(names[k] + " added");
  render();
}
for (const k of [1, 2, 3, 4, 5]) {
  const b = document.createElement("button");
  b.className = "tile";
  b.draggable = true;
  b.innerHTML = badge(k) + names[k] + icon("grip-vertical");
  b.onclick = () => insert(k);
  b.ondragstart = (e) => e.dataTransfer.setData("text/plain", k);
  $("library").append(b);
}
$("canvas").ondragover = (e) => e.preventDefault();
$("canvas").ondrop = (e) => {
  e.preventDefault();
  const k = +e.dataTransfer.getData("text/plain"),
    r = $("world").getBoundingClientRect();
  if ([1, 2, 3, 4, 5].includes(k))
    insert(
      k,
      Math.min(0.9, Math.max(0.1, (e.clientX - r.left) / r.width)),
      Math.min(0.85, Math.max(0.15, (e.clientY - r.top) / r.height)),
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
  if (mission >= 0 || $("missions").classList.contains("selected")) reset();
};
$("missions").onclick = () =>
  show(
    "Choose an incident",
    "Each challenge starts with a fresh topology and a 90-second clock.",
    Object.fromEntries(scenarios.map(([s], i) => [s, () => reset(i)])),
  );
window.onresize = render;
reset();
if (location.hash.startsWith("#lab=")) restore(location.hash.slice(5));
setInterval(() => {
  if (!paused) {
    t++;
    update(true);
  }
}, 1000);
function routes(n, parents) {
  const buttons = {};
  for (const a of parents) {
    const on = linked(a, n);
    buttons[(on ? "Disconnect " : "Connect ") + names[a.k] + " #" + a.id] =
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
    names[n.k] + " #" + n.id,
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
      names
        .slice(1)
        .map(
          (name, i) =>
            name +
            " · " +
            nodes.filter((n) => n.k === i + 1).length +
            " × $" +
            hourly([{ k: i + 1 }]).toFixed(2) +
            "/h",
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
  const code = btoa(
    JSON.stringify([
      +$("traffic").value,
      nodes.map((n) => [
        n.id,
        n.k,
        n.x,
        n.y,
        (n.block || []).filter((id) => nodes.some((a) => a.id === id)),
        n.down && !n.fault,
      ]),
    ]),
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
            names[a.k] +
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
