import { test } from "node:test";
import assert from "node:assert/strict";
import { parseCsv, toCsv } from "./csv.js";

test("csv round-trips quotes, commas, and newlines", () => {
  const rows = [{ a: 'say "hi", then\nleave', b: "plain" }];
  const back = parseCsv(toCsv(rows, ["a", "b"]));
  assert.deepEqual(back, rows);
});
