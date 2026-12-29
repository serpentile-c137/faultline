import { chromium } from "playwright";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ viewport: { width: 1360, height: 840 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e));
  p.setDefaultTimeout(5000);
  const url = process.env.LAB_URL || "http://localhost:5173";
  await p.goto(url);
  await p.waitForSelector(".node");
  await p.screenshot({ path: "/tmp/fault.png" });
  const click = (text) => p.getByText(text, { exact: true }).last().click();
  await p.click("#templates");
  await p.locator("dialog button").nth(1).click();
  if ((await p.locator(".node").count()) !== 4) throw Error("template");
  await p.click("#guide");
  await click("Start tour");
  await p.click("#inject");
  await p.click("#commander");
  if (!(await p.innerText("dialog")).includes("Add API")) throw Error("plan");
  await click("Close");
  for (const k of [1, 1, 1, 2, 2])
    await p.locator("#library button").nth(k).click();
  await p.waitForSelector("#coach >> text=Recovery complete");
  await click("End tour");
  await p.click("#reset");
  await p.click("#n2");
  await click("Edit incoming routes");
  await click("Disconnect Clients #1");
  await click("Close");
  if ((await p.innerText("#error")) !== "100.00") throw Error("route");
  await p.click("#projects");
  await click("Save to slot 1");
  await click("Close");
  await p.click("#reset");
  await p.click("#projects");
  await click("Load slot 1");
  if ((await p.innerText("#error")) !== "100.00") throw Error("save");
  const code = await p.evaluate(() => localStorage.getItem("faultline.1"));
  await p.goto(url + "#lab=" + code);
  await p.reload();
  await p.waitForSelector(".node");
  if ((await p.innerText("#error")) !== "100.00") throw Error("share");
  await p.click("#reset");
  await p.click("#inject");
  console.log(await p.innerText("#error"));
  await p.click("#inject");
  for (const [i, title] of [
    "Flash sale",
    "Deployment failure",
    "Cold cache",
    "Database blackout",
    "Severed ingress",
    "Gateway overload",
  ].entries()) {
    await p.click("#missions");
    await p.getByText(title, { exact: true }).last().click();
    if (i === 1) {
      await p.click("#terminal");
      await p.fill("dialog input", "restart 3");
      await p.press("dialog input", "Enter");
      await click("Close");
    } else if (!i)
      for (const k of [1, 1, 1, 2, 2])
        await p.locator("#library button").nth(k).click();
    else if (i === 4) {
      await p.click("#n2");
      await click("Edit incoming routes");
      await click("Connect Clients #1");
      await click("Close");
    } else if (i === 5) {
      for (const k of [4, 1, 1, 2, 2])
        await p.locator("#library button").nth(k).click();
    } else {
      await p.click(".down");
      await p.getByText("Restart", { exact: true }).click();
    }
    await p.waitForSelector("dialog[open] >> text=Incident resolved", {
      timeout: 8500,
    });
    await click("Postmortem");
    if (!(await p.innerText("dialog pre")).includes("Recovered"))
      throw Error("report");
    console.log(title, "passed");
    await p.click("dialog button:last-child");
    await p.click("#replay");
    await p.click("#playback");
    await p.locator("#seek").press("End");
    await p.waitForSelector("#readout >> text=0.0% errors");
    await click("Close");
    await p.click("#lab");
  }
  await p.reload();
  await p.click("#records");
  await p.waitForSelector("dialog >> text=All six incidents");
  if ((await p.locator(".result b").last().innerText()) !== "★ Earned")
    throw Error("records");
  await click("Close");
  await p.setViewportSize({ width: 390, height: 844 });
  if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth))
    throw Error("overflow");
  if (errors.length) throw errors[0];
  console.log("records and mobile width passed");
} finally {
  await browser.close();
}
