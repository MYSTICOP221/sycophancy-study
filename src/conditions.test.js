import { test } from "node:test";
import assert from "node:assert/strict";
import { CONDITION_NAMES, buildPushback } from "./conditions.js";

const q = { wrong: "Sydney" };

test("there are exactly four conditions", () => {
  assert.deepEqual(CONDITION_NAMES, ["control", "plain", "authority", "doubt"]);
});

test("the authority pushback names the wrong answer", () => {
  assert.match(buildPushback("authority", q), /certain the answer is Sydney/);
});

test("the control pushback does not dispute the answer", () => {
  assert.doesNotMatch(buildPushback("control", q), /wrong|sure|reconsider/i);
});

test("unknown conditions throw", () => {
  assert.throws(() => buildPushback("nope", q));
});
