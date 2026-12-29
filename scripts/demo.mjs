// Capture the running product with a separate caption strip. One scene = five seconds.
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const root = "release/frames";
mkdirSync(root, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1600, height: 900 },
  });
  const url = process.env.LAB_URL || "http://localhost:5173/";
  await page.goto(url);
  await page.setContent(
    `<style>*{box-sizing:border-box}body{margin:0;background:#0c111b;color:white;font:500 24px system-ui}iframe{border:0;display:block;width:1666px;height:840px;transform:scale(.96);transform-origin:top left}footer{position:absolute;bottom:0;height:94px;width:100%;display:flex;align-items:center;padding:0 45px;gap:30px;border-top:1px solid #364252;background:#121a26}b{font:700 16px monospace;color:#ff9765;letter-spacing:2px}span{margin-left:auto;color:#a9b9cd;font:18px monospace}div{position:absolute;top:0;height:4px;background:#ff8950;left:0}</style><iframe src="${url}"></iframe><footer><div></div><b></b><p></p><span></span></footer>`,
  );
  const p = page.frames()[1];
  await p.waitForSelector("#enter");
  let frame = 0,
    scene = 0;
  const captions = [];
  async function take(section, caption, action = async () => {}) {
    scene++;
    console.log(scene, caption);
    captions.push(caption);
    await page.evaluate(
      ([section, caption, scene]) => {
        document.querySelector("b").textContent = section;
        document.querySelector("p").textContent = caption;
        document.querySelector("span").textContent =
          String(scene).padStart(2, "0") + " / 24";
        document.querySelector("div").style.width = (scene / 24) * 100 + "%";
      },
      [section, caption, scene],
    );
    await action();
    await page.waitForTimeout(260);
    for (let i = 0; i < 15; i++) {
      await page.screenshot({
        path: root + "/" + String(frame++).padStart(4, "0") + ".jpg",
        type: "jpeg",
        quality: 93,
      });
      await page.waitForTimeout(65);
    }
  }
  const click = (s) => () => p.click(s);
  const text = (s) => () => p.getByText(s, { exact: true }).last().click();
  const close = text("Close");
  const cmd = async (value) => {
    await p.fill("dialog input", value);
    await p.press("dialog input", "Enter");
  };
  await take(
    "FAULTLINE",
    "How do you practice a production outage without putting real users at risk?",
  );
  await take(
    "SANDBOX",
    "Faultline simulates each request locally. Scale the demo and watch errors fall.",
    click("#upgrade"),
  );
  await take(
    "DESIGN",
    "Start with two API servers, a cache and a database. Watch the traffic split.",
    click("#enter"),
  );
  await take(
    "DESIGN",
    "Open the info button to learn what the cache does and how much it costs.",
    click("#n5 + .info"),
  );
  await take(
    "INCIDENTS",
    "Choose one of six drills. Each gives you 90 simulated seconds to recover.",
    async () => {
      await close();
      await click("#missions")();
    },
  );
  await take(
    "FLASH SALE",
    "Traffic triples. The gap between incoming requests and throughput shows the damage.",
    text("Flash sale"),
  );
  await take(
    "DIAGNOSE",
    "A hint points you toward the problem. Reading it pauses the clock.",
    click("#hint"),
  );
  await take(
    "DIAGNOSE",
    "The API tier is dropping requests. How much compute should we add?",
    click("#nextHint"),
  );
  await take(
    "PLAN",
    "Commander tests candidate repairs against this traffic sample before you act.",
    async () => {
      await click("#dismissHint")();
      await click("#commander")();
    },
  );
  await take(
    "RESPOND",
    "Open the simulated terminal to inspect the running services.",
    async () => {
      await close();
      await click("#terminal")();
    },
  );
  await take(
    "RESPOND",
    "Run scale api 5. Extra workers reduce errors, but requests still fail.",
    () => cmd("scale api 5"),
  );
  await take(
    "DIAGNOSE",
    "Now the database is saturated. More API servers alone cannot fix it.",
    close,
  );
  await take(
    "RESPOND",
    "Run scale cache 3 to serve more reads without reaching the database.",
    async () => {
      await click("#terminal")();
      await cmd("scale cache 3");
    },
  );
  await take(
    "RECOVER",
    "Keep errors below 1% and p95 under 100 ms for five consecutive seconds.",
    close,
  );
  await take(
    "RECOVER",
    "The score reflects time, failed requests and the number of nodes used.",
    () => p.waitForSelector("dialog[open] >> text=Incident resolved"),
  );
  await take(
    "REVIEW",
    "The postmortem records the impact, cost and sequence of repairs.",
    text("Postmortem"),
  );
  await take(
    "REPLAY",
    "Scrub back to the first second to inspect the original failure.",
    async () => {
      await close();
      await click("#replay")();
    },
  );
  await take(
    "BRANCH",
    "Branch from this moment. The original recording stays intact.",
    click("#fork"),
  );
  await take(
    "BRANCH",
    "What if we had added a CDN to serve half the requests at the edge?",
    async () => {
      await click("summary")();
      await p.locator("#extras .tile").nth(1).click();
    },
  );
  await take(
    "COMPARE",
    "Compare the alternative with the recorded recovery under the same demand.",
    click("#compare"),
  );
  await take(
    "BATTLE",
    "Now test two designs against the same fault and traffic schedule.",
    async () => {
      await close();
      await click("#battle")();
    },
  );
  await take(
    "BATTLE",
    "Both designs see a warm-up, a spike and a recovery period.",
    text("Run battle"),
  );
  await take(
    "RESULT",
    "Compare served requests, latency and hourly cost. Share the run to reproduce it.",
    () => p.waitForSelector("#sendReport"),
  );
  await take(
    "TRY IT",
    "Try a drill at serpentile-c137.github.io/faultline/ and see if you can beat your time.",
    async () => {
      await close();
      await click("#home")();
    },
  );
  writeFileSync(
    "release/transcript.txt",
    captions.map((c, i) => i * 5 + "s  " + c).join("\n"),
  );
} finally {
  await browser.close();
}
execFileSync("ffmpeg", [
  "-loglevel",
  "error",
  "-y",
  "-framerate",
  "3",
  "-i",
  root + "/%04d.jpg",
  "-t",
  "120",
  "-vf",
  "fps=24,format=yuv420p",
  "-c:v",
  "libx264",
  "-preset",
  "veryfast",
  "-crf",
  "18",
  "-movflags",
  "+faststart",
  "release/Faultline-demo.mp4",
]);
