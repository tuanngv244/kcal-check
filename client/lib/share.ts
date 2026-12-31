import { translator } from "./i18n";
import {
  type Entry,
  type Lang,
  lookup,
  display,
  kcal,
  label,
  units,
  total,
} from "./food";

export async function createShareImage(
  items: Entry[],
  l: Lang,
  kind: "meal" | "wheel" = "meal",
): Promise<Blob> {
  await document.fonts.ready;
  const t = translator(l);
  const sheet = document.createElement("canvas");
  sheet.width = 960;
  sheet.height = 390 + items.length * 76;
  if (sheet.height > 16000) throw new Error();
  const ctx = sheet.getContext("2d")!;
  ctx.fillStyle = "#fff1cd";
  ctx.fillRect(0, 0, 960, sheet.height);
  const img = new Image();
  img.src = "/kalo.webp";
  await img.decode();
  ctx.drawImage(img, 580, 8, 360, 240);
  ctx.fillStyle = "#38291e";
  ctx.font = '800 70px "Baloo 2"';
  ctx.fillText(
    kind === "wheel"
      ? t("Hôm nay ăn món này!", "Today's food pick!")
      : t("Bữa ăn của mình", "My meal"),
    54,
    102,
    525,
  );
  ctx.fillStyle = "#e6581b";
  ctx.fillText(display(total(items)) + " kcal", 54, 185);
  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.roundRect(25, 255, 910, items.length * 76 + 30, 30);
  ctx.fill();
  ctx.font = '800 30px "Nunito Variable"';
  items.forEach((e, i) => {
    const f = lookup.get(e.id)!;
    ctx.fillStyle = "#38291e";
    ctx.fillText(
      f[l] + " · " + e.qty + " " + label(units(f)[e.unit], l),
      55,
      318 + i * 76,
      630,
    );
    ctx.fillStyle = "#ce490e";
    ctx.fillText(display(kcal(e)) + " kcal", 730, 318 + i * 76, 180);
  });
  ctx.font = '800 44px "Baloo 2"';
  ctx.fillText("Kalo", 54, sheet.height - 38);
  ctx.textAlign = "right";
  ctx.font = '700 28px "Nunito Variable"';
  ctx.fillText("ans-game.fun", 906, sheet.height - 65);
  ctx.font = '600 20px "Nunito Variable"';
  ctx.fillText(
    t("Khẩu phần tham khảo · Thử cùng Kalo", "Estimated portion · Try Kalo"),
    906,
    sheet.height - 30,
    640,
  );
  return new Promise((resolve, reject) =>
    sheet.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Image unavailable"))),
      "image/png",
    ),
  );
}

export function downloadImage(blob: Blob) {
  const href = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.download = "Kalo.png";
  a.href = href;
  a.click();
  setTimeout(() => URL.revokeObjectURL(href), 60000);
}
