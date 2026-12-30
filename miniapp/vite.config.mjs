import { defineConfig } from "vite";
import { resolve } from "node:path";
import {
  cpSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
} from "node:fs";
import sharp from "sharp";

const root = import.meta.dirname;
const assets = resolve(root, "../client/public");
export default defineConfig({
  base: "./",
  publicDir: assets,
  server: { fs: { allow: [resolve(root, "..")] } },
  esbuild: { jsx: "automatic" },
  resolve: {
    alias: [
      {
        find: /^zmp-sdk$/,
        replacement: resolve(root, "node_modules/zmp-sdk/apis/index.es.js"),
      },
      {
        find: /^\.\/lines\.json$/,
        replacement: resolve(root, "src/lines.json"),
      },
    ],
  },
  build: {
    target: "es2020",
    modulePreload: false,
    copyPublicDir: false,
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        entryFileNames: "assets/kalo.module.js",
        assetFileNames: ({ name }) =>
          name?.endsWith(".css")
            ? "assets/kalo.css"
            : "assets/[name]-[hash][extname]",
      },
    },
  },
  plugins: [
    {
      name: "kalo-miniapp-package",
      apply: "build",
      async writeBundle({ dir }) {
        // Mini App has a 10 MB package limit; keep the web originals intact.
        mkdirSync(resolve(dir, "food"), { recursive: true });
        for (const file of readdirSync(resolve(assets, "food"))) {
          if (!file.endsWith(".webp")) continue;
          await sharp(resolve(assets, "food", file))
            .resize(128, 128, { fit: "inside", withoutEnlargement: true })
            .webp({ quality: 74, effort: 5 })
            .toFile(resolve(dir, "food", file));
        }
        for (const name of [
          "kalo.webp",
          "kalo.glb",
          "plate.webp",
          "kalo-book.webp",
          "kalo-calendar.webp",
          "favorite.webp",
          "audio/pop.mp3",
          "audio/win.mp3",
          "audio/wheel.mp3",
        ]) {
          cpSync(resolve(assets, name), resolve(dir, name), {
            recursive: true,
          });
        }
        const config = JSON.parse(
          readFileSync(resolve(root, "app-config.json"), "utf8"),
        );
        for (const path of [...config.listCSS, ...config.listSyncJS])
          statSync(resolve(dir, path));
        let size = 0;
        for (const file of readdirSync(dir, {
          recursive: true,
          withFileTypes: true,
        })) {
          if (!file.isFile()) continue;
          const bytes = statSync(resolve(file.parentPath, file.name)).size;
          if (bytes > 3000000) this.error("File vượt 3 MB: " + file.name);
          size += bytes;
        }
        if (size > 10000000) this.error("Mini App vượt 10 MB");
        console.log("Kalo Mini App: " + (size / 1e6).toFixed(2) + " MB");
      },
    },
  ],
});
