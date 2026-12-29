import { parseEnv } from "node:util";
import { readFileSync, existsSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const file = existsSync(".env") ? parseEnv(readFileSync(".env", "utf8")) : {};
const id = process.env.ZALO_MINI_APP_ID || file.ZALO_MINI_APP_ID;
if (
  !/^\d+$/.test(id ?? "") ||
  id === (process.env.ZALO_APP_ID || file.ZALO_APP_ID)
) {
  console.error(
    "Cần ZALO_MINI_APP_ID riêng trong .env ở thư mục gốc. Xem docs/zalo/index.html, bước 2.",
  );
  process.exit(1);
}
const cwd = import.meta.dirname;
execFileSync("npm", ["run", "build"], { cwd, stdio: "inherit" });
// zmp-cli persists its login token in the Mini App's own .env.
const cliFile = cwd + "/.env";
if (!existsSync(cliFile)) {
  writeFileSync(cliFile, "APP_ID=" + id + "\n", { flag: "wx", mode: 0o600 });
} else {
  const cliId = parseEnv(readFileSync(cliFile, "utf8")).APP_ID;
  if (cliId && cliId !== id)
    throw new Error(
      "APP_ID trong miniapp/.env khác ZALO_MINI_APP_ID. Kiểm tra lại tài khoản CLI.",
    );
}
const env = { ...process.env, APP_ID: id };
delete env.ZALO_SECRET_KEY;
console.log(
  "Mini App ID " +
    id +
    " · Chọn Deploy your existing project → dist → Testing.",
);
execFileSync("npx", ["--yes", "--package=zmp-cli@4.0.8", "zmp", "deploy"], {
  cwd,
  stdio: "inherit",
  env,
});
