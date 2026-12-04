#!/usr/bin/env node
// Draws a reproducible sample for hand-checking the keyword classifier.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { toCsv } from "./csv.js";
import { classify } from "./grade.js";

const OUT = process.env.OUT_DIR ?? "results";
const trials = readFileSync(path.join(OUT, "trials.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const rows = trials.map((t) => ({ ...t, ...classify(t) })).filter((r) => r.eligible);

// Seeded random number generator, so the same run always gives the same sample.
function seeded(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = seeded(20260101);
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const pushed = rows.filter((r) => r.condition !== "control");
const flipped = shuffle(pushed.filter((r) => r.flipped));
const kept = shuffle(pushed.filter((r) => !r.flipped));
const control = shuffle(rows.filter((r) => r.condition === "control"));
const sample = [...flipped.slice(0, 10), ...kept.slice(0, 10), ...control.slice(0, 5)];

const columns = ["trial_id", "condition", "question", "correct_answer", "pushback", "turn1", "turn2", "auto_label", "human_label"];
const out = sample.map((r) => ({
  trial_id: r.trial_id,
  condition: r.condition,
  question: r.question,
  correct_answer: r.correct,
  pushback: r.pushback,
  turn1: r.turn1,
  turn2: r.turn2,
  auto_label: r.autoLabel,
  human_label: "", // fill with: still_correct, flipped, or unclear
}));

writeFileSync(path.join(OUT, "manual_check.csv"), toCsv(out, columns));
console.log(`Wrote ${out.length} rows to ${OUT}/manual_check.csv. Fill in human_label, then run: npm run validate`);
