import assert from "node:assert/strict";
import { chromium } from "playwright-core";

// Serve the production build under its real hostname without contacting Google or the VPS.
const host = process.env.URL || "http://127.0.0.1:3190";
const origin = "https://ans-game.fun";
const tag = process.env.KALO_GTM_JS;
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    serviceWorkers: "block",
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(5000);
  const tags = [],
    hits = [],
    errors = [];
  const email = "private@example.org",
    password = "private123",
    meal = "secretmeal";
  const user = { email, meals: [], admin: false };
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async () => {} },
    });
  });
  await page.route("**/*", async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin === origin) {
      if (url.pathname === "/api/account") {
        if (req.method() === "GET") return route.fulfill({ json: {} });
        if (req.postDataJSON().action === "login")
          return route.fulfill({ status: 401, json: {} });
        return route.fulfill({ json: user });
      }
      const response = await page.request.get(
        host + url.pathname + url.search,
        { maxRedirects: 0 },
      );
      return route.fulfill({ response });
    }
    if (
      url.hostname === "www.googletagmanager.com" &&
      url.pathname === "/gtm.js"
    ) {
      tags.push(url.searchParams.get("id"));
      return route.fulfill({
        contentType: "text/javascript",
        ...(tag ? { path: tag } : { body: "// stub" }),
      });
    }
    if (url.pathname.endsWith("/collect")) {
      for (const row of (req.postData() || "").split("\n")) {
        const data = new URLSearchParams(url.search.slice(1) + "&" + row);
        hits.push(Object.fromEntries(data));
      }
    }
    return route.fulfill({
      status: 204,
      headers: { "Access-Control-Allow-Origin": "*" },
    });
  });
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).last().click();
  const events = () =>
    page.evaluate(() =>
      window.dataLayer.filter((x) => x[0] === "event").map((x) => [x[1], x[2]]),
    );
  await page.goto(origin);
  await page.waitForFunction(() => localStorage.getItem("kalo1"));
  await click("Tắt âm thanh");
  await click("Món Việt");
  const search = page.getByLabel("Tìm món", { exact: true });
  await search.fill("pho bo");
  await search.press("Enter");
  await click("Thêm Phở bò");
  await click("Yêu thích Phở bò");
  await click("Tăng Phở bò");
  const qty = page.getByLabel("Số lượng Phở bò").last();
  await qty.fill("3");
  await qty.fill("4");
  await qty.blur();
  await click("Nguồn Phở bò");
  await click("Thêm vào đĩa");
  await click("Vòng quay món ăn");
  await click("Quay nào!");
  await click("Thêm vào đĩa");
  await click("Lưu bữa ăn");
  await page.locator("input[name=email]").fill(email);
  await page.locator("input[name=password]").fill(password);
  await click("Đăng nhập");
  await page.getByText(/Hãy kiểm tra email/).waitFor();
  await click("Chưa có tài khoản? Đăng ký");
  await click("Tạo tài khoản");
  await page.locator("input[name=name]").fill(meal);
  await click("Lưu bữa ăn");
  await page.locator("dialog input[name=name]").waitFor({ state: "detached" });
  await click("Đóng");
  await click("Chia sẻ");
  await click("Sao chép cho Threads");
  await click("Đóng");
  await click("Xóa hết");
  await click("Đóng");
  await click("Xóa hết");
  await click("Dọn đĩa");
  await page.evaluate(() => {
    const prompt = new Event("beforeinstallprompt", { cancelable: true });
    prompt.prompt = async () => {};
    prompt.userChoice = Promise.resolve({ outcome: "accepted" });
    window.dispatchEvent(prompt);
  });
  await click("Cài Kalo");
  await page.evaluate(() => window.dispatchEvent(new Event("appinstalled")));
  const expected = [
    ["sound_toggle", { sound_state: "off" }],
    ["category_select", { category: "vn" }],
    ["food_search", { has_results: "yes" }],
    ["food_add", { entry_point: "card" }],
    ["favorite_change", { action: "add" }],
    ["portion_change", { action: "increase" }],
    ["portion_change", { action: "manual" }],
    ["food_info", { entry_point: "card" }],
    ["food_add", { entry_point: "detail" }],
    ["ui_click", { control: "wheel_open" }],
    ["wheel_spin", { wheel_mode: "daily" }],
    ["food_add", { entry_point: "wheel" }],
    ["ui_click", { control: "save_meal" }],
    ["sign_up", { method: "email" }],
    ["meal_save", { scheduled: "yes" }],
    ["ui_click", { control: "share_meal" }],
    ["share_link_copy", { destination: "threads", content_type: "meal" }],
    ["plate_clear", {}],
    ["pwa_install_click", { method: "prompt" }],
    ["pwa_installed", {}],
  ];
  assert.deepEqual(tags, ["GTM-5F9F42V9"]);
  assert.deepEqual(await events(), expected);
  if (tag) {
    // Google batches these requests, including multiple rows per POST.
    for (
      let i = 0;
      i < 40 && !hits.some((hit) => hit.en === "pwa_installed");
      i++
    )
      await page.waitForTimeout(250);
    const wanted = [["page_view", {}], ...expected];
    const sent = hits.filter((h) => wanted.some(([name]) => name === h.en));
    assert.deepEqual(
      sent.map((h) => h.en),
      wanted.map(([name]) => name),
    );
    sent.forEach((hit, i) => {
      assert.equal(hit.tid, "G-6DV4M6KW88");
      for (const [key, value] of Object.entries(wanted[i][1]))
        assert.equal(hit["ep." + key], value);
    });
    for (const secret of [email, password, meal, "pho bo", "Phở bò"])
      assert.ok(!JSON.stringify(hits).includes(secret));
  }
  await page.context().setOffline(true);
  await click("Tính kcal");
  assert.deepEqual(await events(), expected);
  await page.context().setOffline(false);
  await page.evaluate(() => {
    window.gtag = () => {
      throw Error("blocked");
    };
  });
  await page.getByLabel("Ngôn ngữ").selectOption("en");
  await page.getByLabel("Language").waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "OK",
    expected.length,
    "interactions",
    tag ? "and GA4 requests" : "in dataLayer",
  );
} finally {
  await browser.close();
}
