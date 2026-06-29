import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { buildForwardHeaders } from "./proxy-headers";

describe("buildForwardHeaders", () => {
  test("forwards only the original client IP from x-forwarded-for", () => {
    const headers = new Headers({
      "content-type": "application/json",
      cookie: "tembo_dashboard_session=private",
      host: "dashboard.example",
      "x-forwarded-for": "196.41.88.10, 10.0.0.4",
      "x-forwarded-host": "dashboard.example",
    });

    const forwarded = buildForwardHeaders(headers);

    assert.equal(forwarded.get("content-type"), "application/json");
    assert.equal(forwarded.get("cookie"), null);
    assert.equal(forwarded.get("host"), null);
    assert.equal(forwarded.get("x-forwarded-host"), null);
    assert.equal(forwarded.get("x-forwarded-for"), "196.41.88.10");
  });

  test("falls back to x-real-ip when x-forwarded-for is absent", () => {
    const headers = new Headers({
      "x-real-ip": "196.41.88.10",
    });

    const forwarded = buildForwardHeaders(headers);

    assert.equal(forwarded.get("x-forwarded-for"), "196.41.88.10");
    assert.equal(forwarded.get("x-real-ip"), null);
  });

  test("does not forward invalid client IP headers", () => {
    const headers = new Headers({
      "x-forwarded-for": "not-an-ip",
      "x-real-ip": "also-not-an-ip",
    });

    const forwarded = buildForwardHeaders(headers);

    assert.equal(forwarded.get("x-forwarded-for"), null);
  });
});
