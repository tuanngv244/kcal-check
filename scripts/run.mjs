import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import pg from "pg";
import catalog from "../data/catalog.json" with { type: "json" };
import { readFileSync } from "node:fs";

const mode = process.argv[2];
const local = resolve(".kalo");
const db = resolve(local, "database");
const run = (cmd, ...args) => execFileSync(cmd, args, { stdio: "inherit" });
let started = false;
async function setup() {
  if (!process.env.DATABASE_URL) {
    mkdirSync(local, { mode: 0o700, recursive: true });
    if (!existsSync(db + "/PG_VERSION"))
      run(
        "initdb",
        "-D",
        db,
        "-E",
        "UTF8",
        "--locale=C",
        "-U",
        "kalo",
        "--auth-local=trust",
        "--auth-host=reject",
      );
    if (!existsSync(db + "/postmaster.pid")) {
      run(
        "pg_ctl",
        "-D",
        db,
        "-l",
        local + "/postgres.log",
        "-o",
        `-c listen_addresses='' -k '${local}'`,
        "-w",
        "start",
      );
      started = true;
    }
    Object.assign(process.env, {
      PGHOST: local,
      PGUSER: "kalo",
      PGDATABASE: "postgres",
      PGPORT: "5432",
    });
  }
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    await client.query(readFileSync("server/schema.sql", "utf8"));
    await client.query(
      `INSERT INTO kalo_catalog(id,record) SELECT r->>'id',r FROM jsonb_array_elements($1) r
    ON CONFLICT(id) DO UPDATE SET record=excluded.record WHERE kalo_catalog.record IS DISTINCT FROM excluded.record`,
      [JSON.stringify(catalog)],
    );
  } finally {
    await client.end();
  }
}
function stop() {
  if (started) run("pg_ctl", "-D", db, "-m", "fast", "stop");
}
try {
  await setup();
} catch (e) {
  stop();
  throw e;
}
const next = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    mode,
    "client",
    ...(mode === "dev" ? ["--webpack"] : []),
    ...process.argv.slice(3),
  ],
  { stdio: "inherit" },
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () => next.kill(signal));
next.on("exit", (code) => {
  stop();
  process.exitCode = code ?? 0;
});
