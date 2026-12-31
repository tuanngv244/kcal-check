import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright-core";
const host = process.env.URL || "http://127.0.0.1:3197";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({
    serviceWorkers: "block",
    reducedMotion: "reduce",
    viewport: { width: 1280, height: 900 },
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.route(/google-analytics\.com|googletagmanager\.com/, (r) =>
    r.abort(),
  );
  await p.addInitScript(() => {
    window.events = [];
    window.clipboardTexts = [];
    window.shares = [];
    window.gtag = (...args) => window.events.push(args);
    window.shareMode = "files";
    window.clipboardBlocked = false;
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text) => {
          if (window.clipboardBlocked) throw Error("blocked");
          window.clipboardTexts.push(text);
        },
      },
    });
    Object.defineProperty(navigator, "canShare", {
      configurable: true,
      value: () => window.shareMode === "files",
    });
    Object.defineProperty(navigator, "share", {
      configurable: true,
      value: async (data) => {
        if (window.shareMode === "cancel")
          throw new DOMException("cancelled", "AbortError");
        if (window.shareMode === "fail")
          throw new DOMException("blocked", "NotAllowedError");
        window.shares.push({
          ...data,
          files: data.files?.map((f) => ({
            name: f.name,
            type: f.type,
            size: f.size,
          })),
        });
      },
    });
  });
  const click = (name) =>
    p.getByRole("button", { name, exact: true }).last().click();
  const eventCount = (name) =>
    p.evaluate(
      (name) => window.events.filter((e) => e[1] === name).length,
      name,
    );
  await p.goto(
    host +
      "/?utm_source=threads&utm_medium=social&utm_campaign=kalo_discovery&utm_content=mascot_01",
  );
  await click("Thêm Phở bò");
  await click("Chia sẻ");
  await p.locator(".sharePreview").evaluate((img) => img.decode());
  await click("Sao chép cho Threads");
  let copied = await p.evaluate(() => window.clipboardTexts.at(-1));
  assert.match(copied, /352/);
  assert.match(copied, /utm_source=threads/);
  assert.match(copied, /utm_campaign=kalo_user_share/);
  assert.ok(!copied.includes("mascot_01"));
  assert.ok(!copied.includes("food="));
  await click("Sao chép cho Facebook");
  assert.match(
    await p.evaluate(() => window.clipboardTexts.at(-1)),
    /utm_source=facebook/,
  );
  assert.equal(await eventCount("share_link_copy"), 2);
  await click("Chia sẻ qua thiết bị");
  let share = await p.evaluate(() => window.shares.at(-1));
  assert.equal(share.files[0].type, "image/png");
  assert.ok(share.files[0].size > 1000);
  assert.match(share.url, /utm_source=share/);
  assert.equal(await eventCount("share_handoff"), 1);
  await p.evaluate(() => (window.shareMode = "cancel"));
  await click("Chia sẻ qua thiết bị");
  assert.equal(await eventCount("share_handoff"), 1);
  await p.evaluate(() => (window.shareMode = "fail"));
  await click("Chia sẻ qua thiết bị");
  await p
    .getByText(
      "Thiết bị chưa chia sẻ được. Bạn có thể tải ảnh hoặc sao chép nội dung bên dưới.",
    )
    .waitFor();
  assert.equal(await eventCount("share_handoff"), 1);
  await p.evaluate(() => (window.shareMode = "link"));
  await click("Chia sẻ qua thiết bị");
  share = await p.evaluate(() => window.shares.at(-1));
  assert.ok(!share.files);
  assert.equal(await eventCount("share_handoff"), 2);
  const dl = p.waitForEvent("download");
  await click("Tải ảnh để chia sẻ");
  const downloaded = await dl;
  await downloaded.saveAs(".kalo/share-meal.png");
  assert.equal(
    readFileSync(".kalo/share-meal.png").toString("ascii", 1, 4),
    "PNG",
  );
  assert.equal(await eventCount("meal_image_download"), 1);
  await p.evaluate(() => (window.clipboardBlocked = true));
  await click("Sao chép cho Threads");
  assert.match(
    await p.getByLabel("Nội dung để sao chép").inputValue(),
    /utm_source=threads/,
  );
  assert.equal(await eventCount("share_link_copy"), 2);
  for (const width of [320, 390, 1280]) {
    await p.setViewportSize({ width, height: 900 });
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    const box = await p.locator("dialog").last().boundingBox();
    assert.ok(box.x >= 0 && box.x + box.width <= width + 1);
    await p.screenshot({ path: ".kalo/share-" + width + ".png" });
  }
  // No food names, calorie values or caption text enter custom event payloads.
  const events = await p.evaluate(() => window.events);
  assert.ok(!JSON.stringify(events).includes("Phở"));
  assert.ok(!JSON.stringify(events).includes("352"));
  await p.setViewportSize({ width: 1280, height: 900 });
  await p.goto(
    host +
      "/?open=wheel&utm_source=threads&utm_medium=social&utm_campaign=kalo_discovery&utm_content=wheel_01",
  );
  await click("Quay nào!");
  await click("Chia sẻ kết quả");
  await p.locator(".sharePreview").evaluate((img) => img.decode());
  await click("Sao chép cho Threads");
  copied = await p.evaluate(() => window.clipboardTexts.at(-1));
  assert.match(copied, /open=wheel/);
  assert.match(copied, /utm_content=wheel/);
  const wheelEvents = await p.evaluate(() => window.events);
  assert.ok(
    wheelEvents.some(
      (e) => e[1] === "share_link_copy" && e[2].content_type === "wheel",
    ),
  );
  const wheelDownload = p.waitForEvent("download");
  await click("Tải ảnh để chia sẻ");
  await wheelDownload;
  assert.equal(await eventCount("wheel_image_download"), 1);
  const count = await eventCount("share_link_copy");
  await p.context().setOffline(true);
  await click("Sao chép cho Facebook");
  assert.equal(await eventCount("share_link_copy"), count);
  await p.context().setOffline(false);
  // Non-Web-Share browsers keep the download and copy actions.
  await p.goto(host);
  await p.evaluate(() =>
    Object.defineProperty(navigator, "share", {
      configurable: true,
      value: undefined,
    }),
  );
  await click("Chia sẻ");
  await p.locator(".sharePreview").waitFor();
  assert.equal(
    await p
      .getByRole("button", { name: "Chia sẻ qua thiết bị", exact: true })
      .count(),
    0,
  );
  // An unavailable image must not block a campaign link.
  await click("Đóng");
  await p.route("**/kalo.webp", (r) => r.abort());
  await p.reload();
  await click("Chia sẻ");
  await p
    .getByText("Chưa tạo được ảnh. Bạn vẫn có thể sao chép link để chia sẻ.")
    .waitFor();
  await click("Sao chép cho Threads");
  assert.equal(await eventCount("share_link_copy"), 1);
  assert.deepEqual(errors, []);
  console.log(
    "OK image generation/download, campaign attribution, native handoff/cancel/failure, clipboard fallback, wheel deep link, responsive layout and offline event suppression",
  );
} finally {
  await browser.close();
}
