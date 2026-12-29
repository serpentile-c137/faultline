import { chromium } from "playwright";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ viewport: { width: 1360, height: 840 } });
  p.on("pageerror", console.error);
  p.setDefaultTimeout(5000);
  await p.goto("http://localhost:5173");
  await p.waitForSelector(".node");
  await p.screenshot({ path: "/tmp/fault.png" });
  await p.click("#inject");
  console.log(await p.innerText("#error"));
  await p.click("#inject");
  for (const [i, title] of [
    "Flash sale",
    "Deployment failure",
    "Cold cache",
  ].entries()) {
    await p.click("#missions");
    await p.getByText(title, { exact: true }).last().click();
    if (!i)
      for (const k of [1, 1, 1, 2, 2])
        await p.locator("#library button").nth(k).click();
    else {
      await p.click(".down");
      await p.getByText("Restart", { exact: true }).click();
    }
    await p.waitForSelector("dialog[open] >> text=Incident resolved", {
      timeout: 8500,
    });
    console.log(title, "passed");
    await p.click("dialog button:last-child");
    await p.click("#lab");
  }
} finally {
  await browser.close();
}
