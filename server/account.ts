import { zaloRequest } from "./zalo";
import { Pool } from "pg";
import { promisify } from "node:util";
import { randomBytes, scrypt, timingSafeEqual, createHash } from "node:crypto";
import { z } from "zod";
import { NextRequest, NextResponse } from "next/server";
import { lookup, total, valid } from "../client/lib/food";
import { registrationPassword } from "../client/lib/password";

const shared = globalThis as typeof globalThis & { kaloPool?: Pool };
const db = (shared.kaloPool ??= new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
}));
const derive = promisify(scrypt);
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
const cookie = "kalo_session";
const error = (status = 400) => NextResponse.json({ error: true }, { status });
const publicOrigin = process.env.KALO_PUBLIC_ORIGIN;

export async function health() {
  try {
    await db.query("SELECT 1 FROM kalo_catalog LIMIT 1");
    return NextResponse.json(
      { status: "ok", app: "kalo" },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return error(503);
  }
}
const auth = z.object({
  email: z.string().trim().toLowerCase().max(254).email(),
  password: z.string().min(1),
});
const meal = z.object({
  name: z.string().trim().min(1).max(80),
  day: z.iso.date().nullable(),
  slot: z.number().int().min(0).max(3),
  zone: z
    .string()
    .max(80)
    .refine((zone) => {
      try {
        new Intl.DateTimeFormat("en", { timeZone: zone });
        return true;
      } catch {
        return false;
      }
    }),
  items: z
    .array(
      z
        .object({
          id: z.string(),
          qty: z.number().positive(),
          unit: z.number().int(),
        })
        .refine(valid),
    )
    .min(1)
    .max(400),
});

export async function account(req: NextRequest, zaloId?: string) {
  const token = zaloId ? "" : hash(req.cookies.get(cookie)?.value || "");
  let user = zaloId
    ? undefined
    : (
        await db.query(
          "SELECT id,email FROM kalo_users JOIN kalo_sessions ON id=account WHERE token=$1 AND expires>now()",
          [token],
        )
      ).rows[0];
  let fresh = "";
  if (req.method === "POST") {
    const origin = req.headers.get("origin");
    if (
      !zaloId &&
      (!origin ||
        new URL(origin).host !== req.headers.get("host") ||
        (publicOrigin && origin !== publicOrigin) ||
        req.headers.get("content-type") !== "application/json")
    )
      return error(403);
    const raw = await req.text();
    if (raw.length > 40000) return error(413);
    const data = JSON.parse(raw);
    if (zaloId) {
      if (
        !["zalo", "save", "remove", "complete", "delete"].includes(data.action)
      )
        return error(403);
      if (data.action === "zalo")
        await db.query(
          "INSERT INTO kalo_users(zalo_id) VALUES ($1) ON CONFLICT(zalo_id) DO NOTHING",
          [zaloId],
        );
      user = (
        await db.query("SELECT id,email FROM kalo_users WHERE zalo_id=$1", [
          zaloId,
        ])
      ).rows[0];
      if (!user) return error(401);
    }
    if (!zaloId && (data.action === "login" || data.action === "register")) {
      const { email, password } = auth.parse(data);
      if (data.action === "register" && !registrationPassword.test(password))
        return error();
      const count = await db.query(
        `INSERT INTO kalo_attempts AS a(email) VALUES ($1) ON CONFLICT(email) DO UPDATE SET
     tries=CASE WHEN a.started<now()-interval '10 minutes' THEN 1 ELSE a.tries+1 END,
     started=CASE WHEN a.started<now()-interval '10 minutes' THEN now() ELSE a.started END RETURNING tries`,
        [hash(email)],
      );
      if (count.rows[0].tries > 12) return error(429);
      const existing = (
        await db.query("SELECT * FROM kalo_users WHERE email=$1", [email])
      ).rows[0];
      const salt =
        existing?.password_hash.split(".")[0] ||
        randomBytes(16).toString("hex");
      const key = (await derive(password, salt, 64)) as Buffer;
      if (data.action === "register") {
        user = (
          await db.query(
            "INSERT INTO kalo_users(email,password_hash) VALUES ($1,$2) ON CONFLICT DO NOTHING RETURNING id,email",
            [email, salt + "." + key.toString("hex")],
          )
        ).rows[0];
        if (!user) return error(409);
      } else {
        if (
          !existing ||
          !timingSafeEqual(
            key,
            Buffer.from(existing.password_hash.split(".")[1], "hex"),
          )
        )
          return error(401);
        user = existing;
      }
      fresh = randomBytes(32).toString("hex");
      await db.query(
        "DELETE FROM kalo_sessions WHERE token=$1 OR expires<=now()",
        [token],
      );
      await db.query(
        "INSERT INTO kalo_sessions(token,account) VALUES ($1,$2)",
        [hash(fresh), user.id],
      );
    } else {
      if (!user) return error(401);
      switch (data.action) {
        case "zalo":
          if (!zaloId) return error();
          break;
        case "save": {
          const m = meal.parse(data);
          const items = m.items.map((e) => ({ ...e, food: lookup.get(e.id) }));
          await db.query(
            "INSERT INTO kalo_meals(account,name,day,slot,zone,items,total) VALUES($1,$2,$3,$4,$5,$6,$7)",
            [
              user.id,
              m.name,
              m.day,
              m.slot,
              m.zone,
              JSON.stringify(items),
              total(items),
            ],
          );
          break;
        }
        case "complete": {
          const id = z.uuid().parse(data.id);
          const completed = z.boolean().parse(data.completed);
          const result = await db.query(
            `UPDATE kalo_meals
             SET completed_at = CASE WHEN $3 THEN COALESCE(completed_at, now()) ELSE NULL END
             WHERE id=$1 AND account=$2 AND day=(now() AT TIME ZONE zone)::date`,
            [id, user.id, completed],
          );
          if (!result.rowCount) return error(400);
          break;
        }
        case "remove":
          await db.query("DELETE FROM kalo_meals WHERE id=$1 AND account=$2", [
            z.uuid().parse(data.id),
            user.id,
          ]);
          break;
        case "review":
          if (user.id !== process.env.KALO_ADMIN_ID) return error(403);
          await db.query(
            "INSERT INTO kalo_reviews(food,reviewer,record,accepted) SELECT id,$1,record,$2 FROM kalo_catalog WHERE id=$3",
            [
              user.id,
              z.boolean().parse(data.accepted),
              z.string().parse(data.id),
            ],
          );
          break;
        case "delete":
        case "logout": {
          if (data.action === "delete")
            await db.query("DELETE FROM kalo_users WHERE id=$1", [user.id]);
          else
            await db.query("DELETE FROM kalo_sessions WHERE token=$1", [token]);
          const res = NextResponse.json({});
          if (!zaloId) res.cookies.delete(cookie);
          return res;
        }
        default:
          return error();
      }
    }
  }
  if (!user) return NextResponse.json({});
  const meals = (
    await db.query(
      "SELECT id,name,day::text,slot,zone,items,total,completed_at IS NOT NULL AS completed FROM kalo_meals WHERE account=$1 ORDER BY created DESC",
      [user.id],
    )
  ).rows;
  const admin = !zaloId && user.id === process.env.KALO_ADMIN_ID;
  const reviews = admin
    ? (
        await db.query(
          "SELECT DISTINCT ON(food) food,accepted FROM kalo_reviews ORDER BY food,created DESC",
        )
      ).rows
    : undefined;
  const res = NextResponse.json(
    {
      email: user.email,
      zalo: zaloId ? true : undefined,
      admin,
      meals,
      reviews,
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
  if (fresh)
    res.cookies.set(cookie, fresh, {
      httpOnly: true,
      sameSite: "lax",
      secure:
        publicOrigin?.startsWith("https://") ||
        req.nextUrl.protocol === "https:",
      path: "/",
      maxAge: 2592000,
    });
  return res;
}
export function handle(req: NextRequest) {
  return dispatch(req);
}
export function handleZalo(req: NextRequest) {
  return zaloRequest(req, (id) => dispatch(req, id));
}
async function dispatch(req: NextRequest, zaloId?: string) {
  try {
    return await account(req, zaloId);
  } catch (e) {
    if (e instanceof z.ZodError || e instanceof SyntaxError) return error();
    console.error(
      "Account request failed",
      e instanceof Error ? e.name : "unknown",
    );
    return error(503);
  }
}
