// Render once when the cover changes. Deploys serve the checked-in PNG.
import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
import sharp from "sharp";

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 2,
  });
  const data = (file) => readFileSync(file).toString("base64");
  const fonts = (folder, sheet) =>
    readFileSync(folder + "/" + sheet, "utf8").replace(
      /url\(([^)]+)\)/g,
      (_, path) => "url(data:font/woff2;base64," + data(folder + "/" + path) + ")",
    );
  await page.setContent(`
    <!doctype html><html lang="vi">
    <style>
      ${fonts("node_modules/@fontsource/baloo-2", "800.css")}
      ${fonts("node_modules/@fontsource-variable/nunito", "index.css")}
      body { margin: 0; background: #fa6326; overflow: hidden; }
      main {
        position: absolute; left: 62px; top: 125px;
        text-align: center; color: #fffaf1;
        font: 800 226px/1 "Baloo 2"; letter-spacing: -9px;
      }
      p {
        margin: -20px 0 0 10px; color: #39271f;
        font: 850 46px/1.2 "Nunito Variable"; letter-spacing: -1.4px;
      }
      aside {
        position: absolute; left: 579px; top: 147px;
        width: 510px; height: 510px; border-radius: 50%; background: #fff4df;
      }
      footer {
        position: absolute; inset: auto 0 0; height: 116px;
        background-color: #fffaf1;
        background-image: linear-gradient(90deg, #fa632636 50%, transparent 50%),
                          linear-gradient(#fa632636 50%, transparent 50%);
        background-size: 96px 78px;
      }
      img { position: absolute; width: 690px; left: 496px; top: 99px }
    </style>
    <aside></aside><footer></footer>
    <main>Kalo<p>Tính calo từng bữa</p></main>
    <img src="data:image/webp;base64,${data("client/public/kalo.webp")}" alt="">
  `);
  await page.evaluate(async () => {
    await document.images[0].decode();
    await document.fonts.ready;
    if (![...document.fonts].some((font) => font.status === "loaded"))
      throw Error("Missing Kalo fonts");
  });
  await sharp(await page.screenshot())
    .resize(1200, 630)
    .png({ compressionLevel: 9 })
    .toFile("client/public/kalo-kcal.png");
} finally {
  await browser.close();
}
