import test from "node:test";
import assert from "node:assert/strict";
import { campaignLink, userShareLink } from "../client/lib/campaign";

test("Campaign links distinguish channels and open the requested tool without meal or account data", () => {
  for (const source of ["threads", "facebook"] as const) {
    const u = new URL(
      campaignLink({ source, content: "wheel_01", entry: "wheel" }),
    );
    assert.equal(u.origin, "https://ans-game.fun");
    assert.equal(u.searchParams.get("open"), "wheel");
    assert.equal(u.searchParams.get("utm_source"), source);
    assert.equal(u.searchParams.get("utm_medium"), "social");
    assert.equal(u.searchParams.get("utm_content"), "wheel_01");
    assert.equal(u.searchParams.get("utm_campaign"), "kalo_discovery");
  }
  const native = new URL(userShareLink("share", "meal"));
  assert.equal(native.searchParams.get("utm_source"), "share");
  assert.equal(native.searchParams.get("utm_medium"), "referral");
  assert.equal(native.searchParams.get("utm_campaign"), "kalo_user_share");
  assert.deepEqual(
    [...native.searchParams.keys()],
    ["utm_source", "utm_medium", "utm_campaign", "utm_content"],
  );
  assert.throws(() =>
    campaignLink({ source: "threads", content: "person@example.org" }),
  );
  assert.throws(() =>
    campaignLink({ source: "threads", content: "x&food=vn57" }),
  );
  assert.throws(() =>
    campaignLink({
      source: "threads",
      content: "x",
      entry: "https://example.org" as "home",
    }),
  );
});
