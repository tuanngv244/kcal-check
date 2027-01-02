import catalog from "../data/catalog.json" with { type: "json" };
import healthArticles from "../data/blog/health.json" with { type: "json" };
import cookingArticles from "../data/blog/cooking.json" with { type: "json" };
import assert from "node:assert/strict";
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
  await p.addInitScript(() => {
    window.seoEvents = [];
    window.gtag = (...args) => window.seoEvents.push(args);
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  // Avoid live ad requests and Analytics traffic from tests.
  await p.route(
    /google-analytics\.com|googletagmanager\.com|googlesyndication\.com/,
    (r) => r.abort(),
  );
  const xml = await (await p.request.get(host + "/sitemap.xml")).text();
  const paths = [
    ...xml.matchAll(/<loc>https:\/\/ans-game\.fun([^<]*)<\/loc>/g),
  ].map((m) => m[1] || "/");
  assert.equal(
    paths.filter(
      (p) => p.startsWith("/foods/") && !p.startsWith("/foods/category/"),
    ).length,
    catalog.length,
  );
  assert.equal(new Set(paths).size, paths.length);
  for (const path of ["/privacy", "/contact"]) assert.ok(paths.includes(path));
  const ads = await p.request.get(host + "/ads.txt");
  assert.equal(ads.status(), 200);
  assert.match(ads.headers()["content-type"], /^text\/plain/);
  const publisher = (await ads.text())
    .trim()
    .match(/^google\.com, (pub-\d{16}), DIRECT, f08c47fec0942fa0$/);
  assert.ok(publisher);
  const home = await (await p.request.get(host)).text();
  assert.ok(
    home.includes(`name="google-adsense-account" content="ca-${publisher[1]}"`),
  );
  assert.ok(!home.includes("adsbygoogle.js"));
  for (const path of ["/privacy", "/contact"])
    assert.ok(home.includes(`href="${path}"`));
  for (const article of [...healthArticles, ...cookingArticles]) {
    const path = "/blog/" + article.slug;
    assert.ok(paths.includes(path), path + " sitemap");
    const response = await p.request.get(host + path);
    assert.equal(response.status(), 200, path);
    const html = await response.text();
    assert.ok(html.includes(article.sections[0].text), path + " static body");
    assert.ok(html.includes('"@type":"Article"'), path + " schema");
  }
  const robots = await (await p.request.get(host + "/robots.txt")).text();
  assert.ok(robots.includes("Sitemap: https://ans-game.fun/sitemap.xml"));
  const image = await p.request.get(host + "/og");
  assert.equal(image.status(), 200);
  assert.match(image.headers()["content-type"], /image\/png/);
  for (const path of [
    "/foods",
    "/foods/pho-bo-vn57",
    "/foods/com-tam-suon-trung-dish001",
    "/foods/category/vn",
    "/bmi-calculator",
    "/bmr-calculator",
    "/tdee-calculator",
    "/protein-calculator",
    "/water-calculator",
    "/calories-calculator",
    "/blog",
    "/blog/category/suc-khoe",
    "/blog/category/nau-an",
    "/blog/bua-an-can-bang-hang-ngay",
    "/blog/luoc-mi-y-khong-bet",
    "/blog/bmr-va-tdee-la-gi",
    "/about",
    "/privacy",
    "/contact",
  ]) {
    const response = await p.goto(host + path);
    assert.equal(response.status(), 200, path);
    const monetized = /^\/(foods|blog)\/(?!category\/)/.test(path);
    const scripts = p.locator('head script[src*="adsbygoogle.js"]');
    assert.equal(await scripts.count(), monetized ? 1 : 0, path);
    if (monetized)
      assert.ok(
        (await scripts.getAttribute("src")).endsWith(
          "client=ca-" + publisher[1],
        ),
      );
    if (path.endsWith("-dish001"))
      assert.match(
        await p.locator(".ingredientEnergy").innerText(),
        /200 g\s+260/,
      );
    if (path === "/contact")
      assert.equal(await p.locator('a[href^="mailto:"]').count(), 1);
    const prose = p.locator("article.prose");
    if (await prose.count()) {
      await prose.hover({ position: { x: 12, y: 12 } });
      assert.deepEqual(
        await prose.evaluate((node) => {
          const style = getComputedStyle(node);
          return [style.borderWidth, style.boxShadow, style.transform];
        }),
        ["0px", "none", "none"],
        path + " must not inherit food card styles on hover",
      );
    }
    assert.equal(await p.locator("h1").count(), 1, path);
    assert.equal(
      await p.locator("link[rel=canonical]").getAttribute("href"),
      "https://ans-game.fun" + path,
    );
    assert.ok(
      await p.locator("meta[name=description]").getAttribute("content"),
    );
    assert.ok(
      await p.locator('meta[property="og:image"]').getAttribute("content"),
    );
    for (const data of await p
      .locator('script[type="application/ld+json"]')
      .allTextContents())
      assert.ok(JSON.parse(data)["@type"]);
    for (const width of [320, 390, 1280]) {
      await p.setViewportSize({ width, height: 900 });
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path + " " + width,
      );
    }
  }
  await p.goto(host + "/privacy");
  await p.locator('a[href="/?open=privacy"]').click();
  await p
    .getByRole("button", { name: "Xóa dữ liệu trên trình duyệt này" })
    .waitFor();
  assert.equal(new URL(p.url()).search, "");
  for (const category of ["suc-khoe", "nau-an"]) {
    await p.goto(host + "/blog/category/" + category);
    assert.equal(await p.locator(".blogEntry").count(), 30);
    await p.locator(".blogEntry").first().click();
    await p.locator('.articleContents a[href="#phan-2"]').click();
    assert.ok(p.url().endsWith("#phan-2"));
  }
  await p.goto(host + "/blog/luoc-mi-y-khong-bet");
  await p.setViewportSize({ width: 390, height: 900 });
  assert.ok(await p.locator(".articleContents").isVisible());
  await p.locator('.articleContents a[href="#phan-4"]').click();
  assert.ok(p.url().endsWith("#phan-4"));
  await p.locator(".articleFood").click();
  assert.ok(p.url().endsWith("-dish305"));
  const publicHtml = await (
    await p.request.get(host + "/foods/pho-bo-vn57")
  ).text();
  assert.ok(
    publicHtml.includes("Khẩu phần tham khảo") && publicHtml.includes("352"),
  );
  const www = await p.request.get(host + "/foods", {
    headers: { host: "www.ans-game.fun" },
    maxRedirects: 0,
  });
  assert.equal(www.status(), 308);
  assert.equal(www.headers().location, "https://ans-game.fun/foods");
  const old = await p.request.get(host + "/food/vn57", { maxRedirects: 0 });
  assert.equal(old.status(), 308);
  assert.ok(old.headers().location.endsWith("/foods/pho-bo-vn57"));
  for (const path of [
    "/foods/no-such-food",
    "/foods/category/nope",
    "/blog/no-such-post",
    "/blog/category/no-such-category",
    "/invalid-calculator",
  ])
    assert.equal((await p.request.get(host + path)).status(), 404, path);
  for (const [path, fields, result] of [
    ["/bmi-calculator", { kg: "72", cm: "180" }, "22.2"],
    ["/bmr-calculator", { kg: "70", cm: "175", age: "30" }, "1483"],
    ["/tdee-calculator", { kg: "70", cm: "175", age: "30" }, "2076"],
    ["/protein-calculator", { kg: "60" }, "49.8"],
    ["/water-calculator", {}, "2.0"],
  ]) {
    await p.goto(host + path);
    for (const [key, value] of Object.entries(fields))
      await p.locator("[name=" + key + "]").fill(value);
    await p.getByRole("button", { name: "Xem kết quả" }).click();
    assert.equal(await p.locator(".toolResult strong").innerText(), result);
    assert.deepEqual(await p.evaluate(() => window.seoEvents), [
      ["event", "calculator_use", { calculator: path.slice(1) }],
    ]);
  }
  await p.goto(host + "/foods/pho-bo-vn57");
  await p.locator(".portionTool input").fill("2");
  assert.equal(await p.locator("output").innerText(), "704 kcal");
  await p.locator(".portionTool .contentButton").click();
  await p.waitForFunction(() =>
    JSON.parse(localStorage.kalo1 || "{}").plate?.some(
      (e) => e.id === "vn57" && e.qty === 2,
    ),
  );
  await p.reload();
  await p.waitForFunction(() =>
    JSON.parse(localStorage.kalo1 || "{}").plate?.some(
      (e) => e.id === "vn57" && e.qty === 2,
    ),
  );
  await p.goto(host + "/foods/pho-bo-vn57");
  await p.locator(".portionTool .contentButton").click();
  await p.waitForFunction(() =>
    JSON.parse(localStorage.kalo1 || "{}").plate?.some(
      (e) => e.id === "vn57" && e.qty === 3,
    ),
  );
  for (const [name, path] of [
    ["food", "/foods/pho-bo-vn57"],
    ["library", "/foods"],
    ["tool", "/tdee-calculator"],
    ["blog", "/blog"],
    ["cooking", "/blog/category/nau-an"],
    ["article", "/blog/luoc-mi-y-khong-bet"],
  ]) {
    await p.goto(host + path);
    for (const width of [390, 1280]) {
      await p.setViewportSize({ width, height: 900 });
      await p.screenshot({
        path: ".kalo/seo-" + name + "-" + width + ".png",
        fullPage: true,
      });
    }
  }
  assert.deepEqual(errors, []);
  console.log(
    "OK sitemap, robots, metadata, structured data, redirects, 404, calculators, portions and responsive layouts",
  );
} finally {
  await browser.close();
}
