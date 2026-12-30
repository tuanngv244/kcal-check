import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import lines from "../client/lib/lines.json" with { type: "json" };
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const host = process.env.URL || "http://127.0.0.1:3190";
const errors = [];
try {
  for (const mobile of [false, true]) {
    const p = await b.newPage({
      viewport: { width: mobile ? 390 : 1440, height: 870 },
      isMobile: mobile,
      hasTouch: mobile,
    });
    p.setDefaultTimeout(5000);
    p.on("pageerror", (e) => errors.push(e));
    p.on("response", (r) => {
      if (r.status() >= 400) console.log("response", r.url(), r.status());
    });
    const button = (name) =>
      p.getByRole("button", { name, exact: true }).last();
    const click = async (name) => button(name).click();
    const close = () => click("Đóng");
    await p.addInitScript(() => {
      window.kaloTest = { pops: 0, spoken: [], wheel: [] };
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () {
        if (this.src.endsWith("/audio/pop.mp3")) {
          this.addEventListener("playing", () => window.kaloTest.pops++, {
            once: true,
          });
        }
        if (
          this.src.includes("/audio/voice/") ||
          /\/(wheel|win)\.mp3$/.test(this.src)
        ) {
          const clips = this.src.includes("/voice/")
            ? window.kaloTest.spoken
            : window.kaloTest.wheel;
          this.addEventListener(
            "playing",
            () => clips.push(new URL(this.src).pathname),
            { once: true },
          );
        }
        return play.call(this);
      };
    });
    await p.goto(host, { waitUntil: "domcontentloaded" });
    await p.waitForSelector("article");
    await p.waitForTimeout(650);
    await p
      .locator("canvas.mascot")
      .waitFor({ state: "visible", timeout: 12000 });
    const frames = await p.locator(".art").screenshot();
    await p.waitForTimeout(230);
    assert.ok(!frames.equals(await p.locator(".art").screenshot()));
    const images = p.locator("article img.photo");
    assert.equal(await images.count(), 16);
    await images.first().evaluate((img) => img.decode());
    assert.equal(await images.first().getAttribute("src"), "/food/vn57.webp");
    await p.getByLabel("Tìm món").fill("ca rot");
    await p.locator("article img.photo").nth(1).waitFor();
    const carrots = await images.evaluateAll(async (nodes) => {
      await Promise.all(nodes.map((node) => node.decode()));
      return nodes.map((node) => node.getAttribute("src"));
    });
    assert.deepEqual(carrots, [
      "/food/170393.webp",
      "/food/170394.webp",
      "/food/168568.webp",
      "/food/dish289.webp",
      "/food/dish292.webp",
      "/food/dish389.webp",
    ]);
    await p.getByLabel("Tìm món").fill("");
    await click("Thêm Phở bò");
    await p.waitForFunction(() => window.kaloTest.pops === 1);
    await p.waitForFunction(() => window.kaloTest.spoken.length === 1);
    assert.equal(await p.locator(".speech").innerText(), lines[0].vi);
    assert.equal(
      await p.evaluate(() => window.kaloTest.spoken[0]),
      "/audio/voice/vi-300.mp3",
    );
    await click("Thêm Cơm trắng");
    await p.waitForFunction(() => window.kaloTest.pops === 2);
    assert.equal(await p.evaluate(() => window.kaloTest.spoken.length), 1);
    if (mobile) await p.locator(".mobileBar").click();
    const plate = p.locator(mobile ? ".mobilePlate" : "aside");
    const sum = () => plate.locator(".total strong").innerText();
    assert.ok(
      await plate
        .locator("input, select")
        .evaluateAll((nodes) =>
          nodes.every((el) => parseFloat(getComputedStyle(el).fontSize) >= 16),
        ),
    );
    assert.equal(await sum(), "557 kcal");
    await plate.getByLabel("Đơn vị Cơm trắng").selectOption({ label: "g" });
    await plate.getByLabel("Số lượng Cơm trắng").fill("150");
    assert.equal(await sum(), "547 kcal");
    await plate.getByLabel("Số lượng Cơm trắng").fill("320");
    await p.waitForFunction(
      () => window.kaloTest.spoken.at(-1) === "/audio/voice/vi-750.mp3",
    );
    assert.equal(
      await p.locator(mobile ? ".sheetSpeech" : ".speech").innerText(),
      lines.find((line) => line.kcal === 750).vi,
    );
    await plate.getByLabel("Số lượng Cơm trắng").fill("150");
    await p.screenshot({ path: "/private/tmp/selected" + mobile + ".png" });
    await click("Chia sẻ");
    const dl = p.waitForEvent("download");
    await click("Tải ảnh để chia sẻ");
    assert.equal((await dl).suggestedFilename(), "Kalo.png");
    await close();
    if (mobile) await close();
    await click("Tắt âm thanh");
    await click("Thêm Phở bò");
    await p.waitForTimeout(180);
    assert.equal(await p.evaluate(() => window.kaloTest.pops), 2);
    assert.equal(await p.evaluate(() => window.kaloTest.spoken.length), 2);
    if (mobile) await p.locator(".mobileBar").click();
    await click("Giảm Phở bò");
    if (mobile) await close();
    await p.getByLabel("Tìm món").fill("trung luoc");
    await click("Yêu thích Trứng gà luộc");
    await click("Nguồn Trứng gà luộc");
    await p.getByText(/USDA SR Legacy/).waitFor();
    await close();
    await p.reload({ waitUntil: "domcontentloaded" });
    await button("Bật âm thanh").waitFor();
    await p.getByLabel("Ngôn ngữ").selectOption("en");
    await click("Favorite Boiled egg");
    await p.getByLabel("Language").selectOption("vi");
    if (mobile) await p.locator(".mobileBar").click();
    assert.equal(await sum(), "547 kcal");
    await click("Lưu bữa ăn");
    const email = "kalo-" + Date.now() + "@example.com";
    const password = p.locator("input[name=password]");
    async function credentials() {
      await p.locator("input[name=email]").fill(email);
      await password.fill("kalo12");
    }
    await click("Chưa có tài khoản? Đăng ký");
    for (const value of ["abc12", "abcdef", "123456"]) {
      await password.fill(value);
      assert.equal(
        await password.evaluate((input) => input.checkValidity()),
        false,
      );
    }
    await credentials();
    await click("Tạo tài khoản");
    await p.locator("input[name=name]").fill("Bữa thử");
    await click("Lưu bữa ăn");
    await p.getByText("Bữa thử", { exact: true }).waitFor();
    const week = p.locator(".mealWeek button");
    const dates = await week.allTextContents();
    await week.nth(0).click();
    assert.deepEqual(await week.allTextContents(), dates);
    await click("Tuần sau");
    await p.getByText("Ngày này chưa có bữa nào.").waitFor();
    await click("Hôm nay");
    await click("Đánh dấu đã ăn");
    await p.getByText("Chuỗi ăn · 1 ngày").waitFor();
    await click("Đã ăn");
    await p.getByText("Chuỗi ăn · 0 ngày").waitFor();
    await click("Đánh dấu đã ăn");
    await p.getByText("Chuỗi ăn · 1 ngày").waitFor();
    await close();
    if (mobile) await close();
    await click("Tài khoản");
    await click("Đăng xuất");
    await click("Đã lưu");
    await password.fill("kalo-local-test-password");
    assert.equal(
      await password.evaluate((input) => input.checkValidity()),
      true,
    );
    await credentials();
    await p.locator("dialog .primary").click();
    await p.getByText("Bữa thử", { exact: true }).waitFor();
    const searchMeals = p.getByRole("searchbox", {
      name: "Tìm bữa hoặc món ăn",
    });
    for (const q of ["bua thu", "pho bo"]) {
      await searchMeals.fill(q);
      await p.getByText("Bữa thử", { exact: true }).waitFor();
    }
    await p.locator(".mealFilters select").selectOption("2");
    await p.getByText("Không tìm thấy bữa phù hợp.").waitFor();
    await click("Xóa bộ lọc");
    await p.getByText("Bữa thử", { exact: true }).click();
    await click("Xóa bữa ăn");
    await button("Xác nhận xóa").waitFor();
    await click("Hủy");
    await click("Lịch ăn");
    await p.getByText("Chuỗi ăn · 1 ngày").waitFor();
    await button("Đã ăn").waitFor();
    await p.getByText("Bữa thử", { exact: true }).click();
    await click("Dùng lại bữa này");
    await click("Đã lưu");
    await p.getByText("Bữa thử", { exact: true }).click();
    await click("Xóa bữa ăn");
    await click("Xác nhận xóa");
    await p.getByText("Chưa lưu bữa ăn nào.").waitFor();
    await close();
    await click("Tài khoản");
    await click("Xóa tài khoản");
    await click("Xóa vĩnh viễn");
    await button("Đăng nhập").waitFor();
    assert.equal(await p.locator(".login span").isVisible(), !mobile);
    assert.ok(await p.locator(".login svg").isVisible());
    await click("Vòng quay món ăn");
    const dishes = () =>
      p
        .locator(".wheelSlice img")
        .evaluateAll((nodes) => nodes.map((img) => img.alt));
    const today = await dishes();
    assert.equal(new Set(today).size, 10);
    await click("Tự chọn món");
    await click("Lấy 10 món hôm nay");
    assert.equal(await p.locator(".wheelPicked button").count(), 10);
    await click("Bỏ chọn tất cả");
    const find = p.getByLabel("Tìm món để quay");
    await find.fill("pho bo");
    await click("Phở bò");
    assert.ok(await button("Áp dụng").isDisabled());
    await find.fill("trung luoc");
    await click("Trứng gà luộc");
    await click("Áp dụng");
    const custom = ["Phở bò", "Trứng gà luộc"];
    assert.deepEqual(await dishes(), custom);
    await click("Quay nào!");
    assert.deepEqual(await p.evaluate(() => window.kaloTest.wheel), []);
    await close();
    await p.reload({ waitUntil: "domcontentloaded" });
    await button("Bật âm thanh").waitFor();
    await click("Bật âm thanh");
    if (mobile) await p.emulateMedia({ reducedMotion: "reduce" });
    await click("Vòng quay món ăn");
    assert.deepEqual(await dishes(), custom);
    await click("Quay nào!");
    if (!mobile) assert.ok(await button("Đang quay…").isDisabled());
    const winner = await p.locator(".wheelWinner h3").innerText();
    await p.waitForFunction(() => window.kaloTest.wheel.length === 1);
    assert.deepEqual(await p.evaluate(() => window.kaloTest.wheel), [
      mobile ? "/audio/win.mp3" : "/audio/wheel.mp3",
    ]);
    const topDish = await p
      .locator(".wheelSlice img")
      .evaluateAll(
        (nodes) =>
          nodes.sort(
            (a, b) => a.getBoundingClientRect().y - b.getBoundingClientRect().y,
          )[0].alt,
      );
    assert.equal(winner, topDish);
    await click("Thêm vào đĩa");
    if (mobile) await p.locator(".mobileBar").click();
    assert.equal(await sum(), winner === "Phở bò" ? "899 kcal" : "625 kcal");
    if (mobile) await close();
    await click("Vòng quay món ăn");
    await click("Tự chọn món");
    await click("Bỏ chọn tất cả");
    await click("Dùng mặc định");
    assert.deepEqual(await dishes(), today);
    await close();
    const language = p.locator(".language select");
    const search = p.locator(".search input");
    await click("Tắt âm thanh");
    await search.fill("com tam");
    await click("Thêm Cơm tấm sườn trứng");
    for (const [code, name] of [
      ["zh", "猪排煎蛋碎米饭"],
      ["ja", "豚焼肉と卵の砕き米ご飯"],
      ["ko", "돼지갈비 계란 껌땀"],
      ["es", "Arroz partido con cerdo y huevo"],
    ]) {
      await language.selectOption(code);
      await search.fill(name);
      await p.locator("article h3").filter({ hasText: name }).first().waitFor();
      assert.equal(await p.locator("article h3").first().innerText(), name);
      await p.locator("article .info").first().click();
      assert.ok((await p.locator("dialog .source a").count()) > 1);
      await p.locator("dialog .icon").first().click();
      assert.equal(await p.evaluate(() => document.documentElement.lang), code);
      assert.equal(
        await p.evaluate(() => document.documentElement.scrollWidth),
        mobile ? 390 : 1440,
      );
    }
    await p.reload();
    await p.locator('html[lang="es"]').waitFor();
    if (mobile) await p.locator(".mobileBar").click();
    await plate
      .getByText("Arroz partido con cerdo y huevo", { exact: true })
      .waitFor();
    await p.goto(host + "/food/dish026?lang=ja");
    assert.equal(await p.locator("h1").innerText(), "鶏肉のフォー");
    await p.goto(host + "/food/168878", { waitUntil: "domcontentloaded" });
    await p.getByText(/USDA SR Legacy/).waitFor();
    console.log("OK", mobile ? "mobile" : "desktop");
    await p.close();
  }
  assert.deepEqual(errors, []);
} catch (e) {
  const p = b.contexts().at(-1)?.pages()[0];
  console.log(errors, await p?.locator("[role=alert]").allInnerTexts());
  throw e;
} finally {
  await b.close();
}
