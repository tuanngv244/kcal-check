import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const host = process.env.URL || "http://127.0.0.1:3197";
const errors = [];
const context = await chromium.launchPersistentContext("", {
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
  viewport: { width: 390, height: 850 },
  reducedMotion: "reduce",
});
context.on("weberror", (error) => errors.push(error.error().message));
context.on("response", (r) => {
  if (r.status() >= 400) console.log(r.status(), r.url());
});
const screenshot = async (page, name) => {
  if (process.env.KALO_SCREENSHOTS)
    await page.screenshot({ path: ".kalo/pwa-" + name + ".png" });
};
context.setDefaultTimeout(10000);
try {
  const first = await context.newPage();
  const cdp = await context.newCDPSession(first);
  await cdp.send("Page.enable");
  await first.addInitScript(() => {
    window.addEventListener("beforeinstallprompt", (event) => {
      if (event.isTrusted) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    });
  });
  await first.goto(host);
  await first.locator("article").first().waitFor();
  const manifestUrl = await first
    .locator("link[rel=manifest]")
    .getAttribute("href");
  const manifest = await (
    await context.request.get(new URL(manifestUrl, host).href)
  ).json();
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.start_url, "/");
  for (const size of [192, 512]) {
    const icon = manifest.icons.find(
      (icon) => icon.sizes === size + "x" + size,
    );
    const png = await (await context.request.get(host + icon.src)).body();
    assert.equal(png.readUInt32BE(16), size);
    assert.equal(png.readUInt32BE(20), size);
  }
  const worker = await context.request.get(host + "/sw.js");
  assert.match(worker.headers()["cache-control"], /no-store/);
  assert.match(worker.headers()["content-type"], /javascript/);
  await first.waitForFunction(
    () => navigator.serviceWorker.controller?.state === "activated",
    undefined,
    { timeout: 25000 },
  );
  const checks = await cdp.send("Page.getInstallabilityErrors");
  console.log("Chrome installability", checks);
  assert.deepEqual(checks.installabilityErrors, []);
  for (const width of [320, 360, 390, 790, 800, 961, 1120, 1440]) {
    await first.setViewportSize({ width, height: 840 });
    const fits = await first.evaluate(() => {
      const header = document.querySelector("header").getBoundingClientRect();
      return (
        document.documentElement.scrollWidth <= innerWidth &&
        header.height < 125 &&
        document.querySelector(".login").getBoundingClientRect().right <=
          innerWidth
      );
    });
    assert.ok(fits, "Header at " + width);
    if ([320, 390, 1440].includes(width)) await screenshot(first, width);
  }
  await first.setViewportSize({ width: 390, height: 850 });
  await first.getByLabel("Cài Kalo").click();
  await first
    .getByRole("dialog")
    .getByText(/iPhone/)
    .waitFor();
  await screenshot(first, "help");
  await first.getByLabel("Đóng", { exact: true }).click();
  await first.evaluate(() => {
    const event = new Event("beforeinstallprompt", { cancelable: true });
    event.prompt = async () => {
      window.clicked = true;
    };
    event.userChoice = Promise.resolve({ outcome: "accepted" });
    window.dispatchEvent(event);
  });
  await first.getByLabel("Cài Kalo").click();
  await first.waitForFunction(
    () => window.clicked && !document.querySelector(".installKalo"),
  );
  await first.getByLabel("Thêm Phở bò", { exact: true }).click();
  await first.waitForFunction(
    () => JSON.parse(localStorage.kalo1).plate.length === 1,
  );
  const keys = await first.evaluate(async () => {
    const keys = [];
    for (const name of await caches.keys())
      for (const req of await (await caches.open(name)).keys())
        keys.push(new URL(req.url).pathname);
    return keys;
  });
  const catalog = JSON.parse(readFileSync("data/catalog.json", "utf8"));
  assert.ok(catalog.every((f) => keys.includes("/food/" + f.id + ".webp")));
  assert.ok(keys.includes("/audio/voice/vi-300.mp3"));
  assert.ok(
    !keys.some((k) => k.startsWith("/api/") || k.startsWith("/health")),
  );
  await first.close();
  await context.setOffline(true);
  const page = await context.newPage();
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).last().click();
  const res = await page.goto(host + "/", { waitUntil: "domcontentloaded" });
  assert.ok(res.fromServiceWorker());
  await page.locator(".offlineNote").waitFor();
  await page
    .locator("canvas.mascot")
    .waitFor({ state: "visible", timeout: 15000 });
  assert.match(await page.locator(".mobileBar").innerText(), /352 kcal/);
  await page.getByLabel("Tìm món").fill("ca rot");
  await page
    .locator("article img.photo")
    .first()
    .evaluate((img) => img.decode());
  await page.getByLabel("Tìm món").fill("");
  await click("Thêm Cơm trắng");
  assert.match(await page.locator(".mobileBar").innerText(), /557 kcal/);
  await page.locator(".mobileBar").click();
  await click("Chia sẻ");
  await page.locator(".sharePreview").evaluate((img) => img.decode());
  const shareDownload = page.waitForEvent("download");
  await click("Tải ảnh để chia sẻ");
  assert.equal((await shareDownload).suggestedFilename(), "Kalo.png");
  await click("Đóng");
  await click("Đóng");
  await screenshot(page, "offline");
  await click("Lịch ăn");
  await page
    .getByRole("dialog")
    .getByText(/Kết nối mạng/)
    .waitFor();
  await click("Đóng");
  const range = await page.evaluate(async () => {
    const r = await fetch("/audio/voice/vi-300.mp3", {
      headers: { Range: "bytes=2-12" },
    });
    return [r.status, (await r.arrayBuffer()).byteLength];
  });
  assert.deepEqual(range, [206, 11]);
  await page.goto(host + manifest.shortcuts[0].url);
  await click("Quay nào!");
  await page.locator(".wheelWinner").waitFor();
  await click("Thêm vào đĩa");
  const refresh = page.waitForResponse((r) => r.url().endsWith("/api/account"));
  await context.setOffline(false);
  assert.ok((await refresh).ok());
  await page.locator(".offlineNote").waitFor({ state: "hidden" });
  assert.deepEqual(errors, []);
  console.log(
    "OK manifest, install flows, offline launch, photos, audio ranges, GLB, plate, wheel and reconnect",
  );
} catch (e) {
  console.error(errors);
  throw e;
} finally {
  await context.close();
}
