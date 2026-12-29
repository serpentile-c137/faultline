import { chromium } from "playwright";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ viewport: { width: 1360, height: 840 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e));
  p.setDefaultTimeout(15000);
  const url = process.env.LAB_URL || "http://localhost:5173";
  await p.goto(url);
  await p.screenshot({ timeout: 20000, path: "/tmp/landing.png" });
  await p.click("#upgrade");
  if (!(await p.innerText("#previewStats")).includes("0.0%"))
    throw Error("landing");
  await p.click("#enter");
  await p.waitForSelector(".node");
  await p.screenshot({ timeout: 20000, path: "/tmp/fault.png" });
  const click = (text) => p.getByText(text, { exact: true }).last().click();
  await p.click("summary");
  for (const btn of await p.locator(".libraryRow .info").all()) {
    await btn.click();
    if (!(await p.innerText("dialog")).includes("Base capacity"))
      throw Error("missing explanation");
    await click("Close");
  }
  await p.click("summary");
  await p.click("#n1 + .info");
  await click("Close");
  if ((await p.locator(".node").count()) !== 6) throw Error("info added nodes");
  await p.click("#createCustom");
  await p.fill('[name="title"]', "Orders Ω");
  await p.selectOption('[name="role"]', "5");
  await p.fill('[name="description"]', "Routes order traffic");
  await p.fill('[name="rps"]', "500");
  await p.fill('[name="ms"]', "120");
  await p.fill('[name="price"]', "0.45");
  await click("Save and add");
  await p.waitForSelector("#n7");
  if ((await p.innerText("#ok")) !== "500") throw Error("custom capacity");
  await p.click("#n7 + .info");
  if (!(await p.innerText("dialog")).includes("Routes order traffic"))
    throw Error("description");
  await click("Edit component");
  await p.fill('[name="rps"]', "700");
  await click("Save changes");
  await p.click("#projects");
  await click("Save to slot 2");
  await click("Close");
  await p.reload();
  await p.click("#projects");
  await click("Load slot 2");
  if ((await p.innerText("#ok")) !== "700") throw Error("instance edit");
  await p.click("#customList .info");
  await click("Remove from library");
  console.log("custom components and info passed");
  await p.click("#battle");
  await click("Run battle");
  await p.click("#sendReport", { timeout: 15000 });
  const urlReport = await p.inputValue("#shareURL");
  await click("Close");
  await p.goto(urlReport);
  await p.waitForSelector("#sendReport", { timeout: 15000 });
  if (!(await p.innerText("#versus")).includes("Orders Ω"))
    throw Error("battle lost custom component");
  await click("Close");
  await p.click("#missions");
  await click("Share a challenge");
  await click("Cold cache");
  const link = await p.inputValue("#shareURL");
  await click("Close");
  await p.goto(link);
  await click("Start challenge");
  await p.click("#exit");
  await p.click("summary");
  for (let i = 0; i < 6; i++) await p.locator("#extras .tile").nth(i).click();
  if ((await p.locator(".node").count()) !== 12) throw Error("extras");
  await p.click("summary");
  await p.click("#reset");
  console.log("battle links, challenge and components passed");
  await p.click("#templates");
  await p.locator("dialog button").nth(1).click();
  if ((await p.locator(".node").count()) !== 4) throw Error("template");
  await p.click("#guide");
  await click("Start tour");
  await p.click("#inject");
  await p.click("#commander");
  await p.fill("#question input", "How can I recover?");
  await p.click("#question button");
  await p.waitForSelector("#transcript >> text=Add API");
  if (!(await p.innerText("dialog")).includes("Add API")) throw Error("plan");
  await click("Close");
  for (const k of [1, 1, 1, 2, 2])
    await p.locator("#library .tile").nth(k).click();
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
    await p.click("#hint");
    if ((await p.innerText("#hintStep")) !== "HINT 1 / 3")
      throw Error("first clue");
    const progress = await p.innerText("#progress");
    if (!i) await p.waitForTimeout(1100);
    await p.click("#nextHint");
    await p.click("#nextHint");
    const answer = await p.innerText("#hintText");
    if (
      !answer.includes(
        [
          "five servers",
          "Restart",
          "Restart",
          "Restart",
          "incoming routes",
          "second gateway",
        ][i],
      )
    )
      throw Error(answer);
    if (progress !== (await p.innerText("#progress")))
      throw Error("hint timer");
    await p.click("#dismissHint");
    if (i === 1) {
      await p.click("#terminal");
      await p.fill("dialog input", "restart 3");
      await p.press("dialog input", "Enter");
      await click("Close");
    } else if (!i)
      for (const k of [1, 1, 1, 2, 2])
        await p.locator("#library .tile").nth(k).click();
    else if (i === 4) {
      await p.click("#n2");
      await click("Edit incoming routes");
      await click("Connect Clients #1");
      await click("Close");
    } else if (i === 5) {
      for (const k of [4, 1, 1, 2, 2])
        await p.locator("#library .tile").nth(k).click();
    } else {
      await p.click(".down");
      await p.getByText("Restart", { exact: true }).click();
    }
    await p.waitForSelector("dialog[open] >> text=Incident resolved", {
      timeout: 15000,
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
    if (i === 0) {
      await p.locator("#seek").press("Home");
      await p.click("#fork");
      await p.locator("#library .tile").nth(1).click();
      await p.click("#compare");
      await p.waitForSelector("dialog >> text=Original failures");
    }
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
