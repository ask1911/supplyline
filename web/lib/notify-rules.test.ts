import assert from "node:assert/strict";
import { test } from "node:test";
import { pushEndpointOk, sendRule } from "./notify-rules.ts";

test("real push services are accepted", () => {
  for (const u of [
    "https://fcm.googleapis.com/fcm/send/abc",
    "https://updates.push.services.mozilla.com/wpush/v2/abc",
    "https://web.push.apple.com/abc",
    "https://wns2-par02p.notify.windows.com/w/?token=abc",
  ])
    assert.equal(pushEndpointOk(u), true, u);
});

test("other addresses are refused", () => {
  for (const u of ["https://example.com/x", "http://fcm.googleapis.com/x", "https://fcm.googleapis.com.evil.test/x", "https://evilpush.apple.com.test/", "https://127.0.0.1/", "https://fcm.googleapis.com:8443/x", "nope"])
    assert.equal(pushEndpointOk(u), false, u);
});

test("an email is only sent to after it is confirmed, and forgotten after a week", () => {
  const created = "2026-12-01T00:00:00.000Z";
  const at = (d: string) => Date.parse(d);
  assert.equal(sendRule({ kind: "email", created }, at("2026-12-02")), "wait");
  assert.equal(sendRule({ kind: "email", created }, at("2026-12-20")), "delete");
  assert.equal(sendRule({ kind: "email", created, confirmed: created }, at("2026-12-20")), "send");
  assert.equal(sendRule({ kind: "push", created }, at("2027-12-20")), "send");
});
