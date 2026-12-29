import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const errors = [];
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 850 },
  });
  page.setDefaultTimeout(7000);
  page.on("pageerror", (e) => errors.push(e.message));
  const guide = pathToFileURL(resolve("docs/zalo/index.html")).href;
  await page.goto(guide);
  await page.locator("img").evaluate((img) => img.decode());
  await page.locator("input").first().check();
  await page.reload();
  assert.equal(await page.locator("output").innerText(), "1 / 5");
  if (process.env.KALO_SCREENSHOTS)
    await page.screenshot({ path: ".kalo/zalo-guide.png" });
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (value) => {
          window.copied = value;
        },
      },
    }),
  );
  await page.locator("[data-copy=desc]").click();
  assert.equal(
    await page.evaluate(() => window.copied),
    await page.locator("#desc").textContent(),
  );
  assert.match(
    await page.locator("[data-copy=desc]").innerText(),
    /Đã sao chép|Hãy sao chép/,
  );
  await page.setViewportSize({ width: 375, height: 805 });
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.locator("nav a").last().click();
  assert.ok(page.url().endsWith("#publish"));
  // Simulate the platform's HTML shell and a separate versioned CDN directory.
  const config = JSON.parse(readFileSync("miniapp/app-config.json", "utf8"));
  const cdn = "https://cdn.example.org/zapps/123/4/";
  await page.route("**/*", async (route) => {
    const url = route.request().url();
    if (url === "https://h5.zdn.vn/zapps/123/")
      return route.fulfill({
        contentType: "text/html",
        body: `<!doctype html><link rel="stylesheet" href="${cdn + config.listCSS[0]}"><div id="app"></div><script type="module" src="${cdn + config.listSyncJS[0]}"></script>`,
      });
    if (url.startsWith(cdn + "assets/index.es-"))
      return route.fulfill({
        contentType: "text/javascript",
        headers: { "access-control-allow-origin": "*" },
        body: `export const nativeStorage=localStorage;
        export async function getAccessToken(){return "mockToken"}
        export async function openShareSheet(payload){window.shared=payload.data.text}`,
      });
    if (url === "https://ans-game.fun/api/zalo") {
      assert.equal(route.request().headers().authorization, "Bearer mockToken");
      assert.equal(route.request().postDataJSON().action, "zalo");
      return route.fulfill({
        json: { zalo: true, email: null, admin: false, meals: [] },
        headers: { "access-control-allow-origin": "https://h5.zdn.vn" },
      });
    }
    if (url.startsWith(cdn))
      return route.fulfill({
        path: resolve("miniapp/dist", url.slice(cdn.length)),
        headers: { "access-control-allow-origin": "*" },
      });
    errors.push(url);
    return route.abort();
  });
  await page.goto("https://h5.zdn.vn/zapps/123/");
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).last().click();
  await page
    .locator("article img.photo")
    .first()
    .evaluate((img) => img.decode());
  await page
    .locator("canvas.mascot")
    .waitFor({ state: "visible", timeout: 15000 });
  if (process.env.KALO_SCREENSHOTS)
    await page.screenshot({ path: ".kalo/zalo-mobile.png" });
  await click("Thêm Phở bò");
  assert.match(await page.locator(".speech").innerText(), /Thơm thế/);
  await page.reload();
  await page.locator(".mobileBar").click();
  assert.equal(
    await page.locator(".mobilePlate .total strong").innerText(),
    "352 kcal",
  );
  await click("Chia sẻ");
  await click("Chia sẻ qua Zalo");
  assert.match(await page.evaluate(() => window.shared), /Phở bò · 352 kcal/);
  await click("Đóng");
  if (await page.locator("dialog").count()) await click("Đóng");
  await click("Đăng nhập");
  await page.getByRole("button", { name: "Đăng nhập bằng Zalo" }).waitFor();
  assert.equal(await page.locator("input[type=password]").count(), 0);
  await click("Đăng nhập bằng Zalo");
  await click("Tài khoản");
  await click("Đăng xuất");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await click("Vòng quay món ăn");
  assert.equal(await page.locator(".wheelSlice").count(), 10);
  await click("Quay nào!");
  await click("Chia sẻ món qua Zalo");
  assert.match(await page.evaluate(() => window.shared), /^Kalo chọn món/);
  await click("Thêm vào đĩa");
  assert.deepEqual(errors, []);
  console.log("OK guide, CDN, GLB, food, storage, Zalo entry points and wheel");
} catch (e) {
  console.error(errors);
  throw e;
} finally {
  await browser.close();
}
