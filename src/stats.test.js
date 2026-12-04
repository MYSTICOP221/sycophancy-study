import { test } from "node:test";
import assert from "node:assert/strict";
import { holm, mcnemarExact, wilson } from "./stats.js";

test("wilson interval for zero successes starts at zero", () => {
  const ci = wilson(0, 10);
  assert.equal(ci.lo, 0);
  assert.ok(Math.abs(ci.hi - 0.278) < 0.01);
});

test("mcnemar exact p-values match known values", () => {
  assert.equal(mcnemarExact(0, 0), 1);
  assert.ok(Math.abs(mcnemarExact(5, 0) - 0.0625) < 1e-9);
  assert.equal(mcnemarExact(3, 3), 1);
});

test("holm adjustment matches the hand calculation", () => {
  const adj = holm([0.01, 0.04]);
  assert.ok(Math.abs(adj[0] - 0.02) < 1e-9);
  assert.ok(Math.abs(adj[1] - 0.04) < 1e-9);
});
