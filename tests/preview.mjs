import { chromium } from "playwright-core";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
for (const width of [1440, 390, 1150]) {
  const p = await browser.newPage({
    viewport: { width, height: width === 1440 ? 1420 : 900 },
  });
  p.on("pageerror", (e) => console.error(e));
  await p.goto("http://127.0.0.1:3190", { waitUntil: "domcontentloaded" });
  await p.locator("canvas.mascot").waitFor({ state: "visible" });
  await p.waitForTimeout(450);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: "/private/tmp/kalo" + width + ".png" });
  if (width === 1440) {
    await p.locator(".track button").nth(1).click();
    await p.waitForTimeout(450);
    await p.screenshot({ path: "/private/tmp/kalo-vn.png" });
  }
  await p.close();
}
await browser.close();
