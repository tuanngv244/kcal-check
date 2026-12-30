// Run after next build so the service worker knows the exact hashed chunks,
// including the lazy Three.js scene. Only the static calculator is public.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
const build = "client/.next";
const assets = "client/public";
const shell = [
  "/",
  "/manifest.webmanifest",
  "/kalo.webp",
  "/kalo.glb",
  "/plate.webp",
  "/kalo-book.webp",
  "/kalo-calendar.webp",
  "/favorite.webp",
  ...[180, 192, 512].map((size) => `/icons/kalo-${size}.png`),
];
for (const path of readdirSync(build + "/static", { recursive: true })) {
  if (!/\.(js|css|woff2)$/.test(path) || /chunks\/app\/.+\//.test(path))
    continue;
  shell.push("/_next/static/" + path);
}

// One download for the catalog and voice clips instead of hundreds of
// separate HTTP requests. The worker restores normal URLs in Cache Storage.
const media = [];
const parts = [];
for (const dir of ["food", "audio"]) {
  for (const name of readdirSync(assets + "/" + dir, {
    recursive: true,
  }).sort()) {
    if (!/\.(webp|mp3)$/.test(name)) continue;
    const path = "/" + dir + "/" + name;
    const bytes = readFileSync(assets + path);
    parts.push(bytes);
    media.push([path, bytes.length]);
  }
}
const archive = Buffer.concat(parts);
const mediaId = createHash("sha256")
  .update(JSON.stringify(media))
  .update(archive)
  .digest("hex")
  .slice(0, 20);
const buildId = readFileSync(build + "/BUILD_ID", "utf8").trim();
writeFileSync(build + "/static/kalo-" + mediaId + ".bin", archive);
const config = JSON.stringify({ buildId, shell, mediaId, media });
writeFileSync(
  assets + "/sw.js",
  `const KALO = ${config};\n` +
    readFileSync("scripts/service-worker.js", "utf8"),
);
console.log(
  `Kalo PWA · ${shell.length} shell resources · ${media.length} media files (${(archive.length / 1e6).toFixed(2)} MB)`,
);
