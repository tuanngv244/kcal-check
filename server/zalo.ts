import { createHmac } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

const origin = "https://h5.zdn.vn";

// This route never reads the web session cookie or accepts a client-supplied ID.
export async function zaloRequest(
  req: NextRequest,
  run: (id: string) => Promise<NextResponse>,
) {
  if (req.headers.get("origin") !== origin)
    return new NextResponse(null, { status: 403 });
  const reply = (status: number) => new NextResponse(null, { status });
  async function dispatch() {
    if (req.method === "OPTIONS") return reply(204);
    if (
      req.method !== "POST" ||
      req.headers.get("content-type") !== "application/json"
    )
      return reply(400);
    const app = process.env.ZALO_APP_ID;
    const secret = process.env.ZALO_SECRET_KEY;
    if (!app || !/^\d+$/.test(app) || !secret) return reply(503);
    const token = /^Bearer (\S{1,4096})$/.exec(
      req.headers.get("authorization") ?? "",
    )?.[1];
    if (!token) return reply(401);
    const url = new URL("https://graph.zalo.me/v2.0/me");
    url.searchParams.set("fields", "id");
    url.searchParams.set(
      "appsecret_proof",
      createHmac("sha256", secret).update(token).digest("hex"),
    );
    const result = await fetch(url, {
      headers: { access_token: token },
      redirect: "error",
      signal: AbortSignal.timeout(6000),
      cache: "no-store",
    });
    if (!result.ok) return reply(result.status >= 500 ? 503 : 401);
    const profile = await result.json();
    if (
      profile?.error ||
      typeof profile?.id !== "string" ||
      !/^\d{1,32}$/.test(profile.id)
    )
      return reply(401);
    return run(app + ":" + profile.id);
  }
  const res = await dispatch().catch(() => reply(503));
  res.headers.set("Access-Control-Allow-Origin", origin);
  res.headers.set("Vary", "Origin");
  res.headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.headers.set(
    "Access-Control-Allow-Headers",
    "Authorization, Content-Type",
  );
  res.headers.set("Cache-Control", "private, no-store");
  return res;
}
