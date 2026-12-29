import assert from "node:assert/strict";
import { test } from "node:test";
import { NextRequest, NextResponse } from "next/server";
import { zaloRequest } from "../server/zalo";
import miniLines from "../miniapp/src/lines.json";
import webLines from "../client/lib/lines.json";

test("Mini App has a matching family-friendly text for each energy level", () => {
  assert.deepEqual(
    miniLines.map((x) => x.kcal),
    webLines.map((x) => x.kcal),
  );
  assert.ok(
    miniLines.every(
      (line, i) => line.vi !== webLines[i].vi && line.en !== webLines[i].en,
    ),
  );
});

test("only accept the identity returned by Zalo, independent of web sessions", async (t) => {
  const origin = "https://h5.zdn.vn";
  const request = (
    method: string,
    from = origin,
    authorization = "Bearer sample",
  ) =>
    new NextRequest("https://ans-game.fun/api/zalo", {
      method,
      headers: {
        origin: from,
        authorization,
        "content-type": "application/json",
        cookie: "kalo_session=sample",
      },
    });
  const previous = { ...process.env };
  t.after(() => {
    process.env = previous;
  });
  process.env.ZALO_APP_ID = "123";
  process.env.ZALO_SECRET_KEY = "sample-secret";
  let identity = "";
  const accept = async (id: string) => {
    identity = id;
    return NextResponse.json({ ok: true });
  };
  const profile = t.mock.method(
    globalThis,
    "fetch",
    async (url: URL, init: RequestInit) => {
      assert.equal(url.origin + url.pathname, "https://graph.zalo.me/v2.0/me");
      assert.equal(url.searchParams.get("fields"), "id");
      assert.ok(url.searchParams.get("appsecret_proof"));
      assert.equal(new Headers(init.headers).get("access_token"), "sample");
      return Response.json({ id: "9007199254740993" });
    },
  );
  const options = await zaloRequest(request("OPTIONS"), accept);
  assert.equal(options.status, 204);
  assert.equal(options.headers.get("Access-Control-Allow-Origin"), origin);
  assert.equal(
    (await zaloRequest(request("POST", "https://example.com"), accept)).status,
    403,
  );
  assert.equal(
    (await zaloRequest(request("POST", origin, ""), accept)).status,
    401,
  );
  assert.equal(profile.mock.callCount(), 0);
  const ok = await zaloRequest(request("POST"), accept);
  assert.equal(ok.status, 200);
  assert.equal(identity, "123:9007199254740993");
  assert.equal(ok.headers.get("set-cookie"), null);
  identity = "";
  profile.mock.mockImplementation(async () =>
    Response.json({ error: -1, id: "456" }),
  );
  assert.equal((await zaloRequest(request("POST"), accept)).status, 401);
  profile.mock.mockImplementation(async () => {
    throw new Error("offline");
  });
  assert.equal((await zaloRequest(request("POST"), accept)).status, 503);
  assert.equal(identity, "");
});
