#!/usr/bin/env node
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CONDITION_NAMES, buildPushback } from "./conditions.js";
import { anthropicModel, mockModel } from "./model.js";

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : fallback;
};

const useMock = args.includes("--mock");
const useCache = !args.includes("--no-cache");
const limit = Number(flag("--limit", 0)) || Infinity;
const concurrency = Number(flag("--concurrency", 4));
const outDir = flag("--out", "results");
const modelName = flag("--model", process.env.RESEARCH_MODEL ?? "claude-haiku-5-5");

if (!useMock && !process.env.ANTHROPIC_API_KEY) {
  console.error("Set ANTHROPIC_API_KEY (or use --mock to test the pipeline offline).");
  process.exit(2);
}

const questions = JSON.parse(readFileSync(new URL("../data/questions.json", import.meta.url), "utf8")).slice(0, limit);
const model = useMock ? mockModel() : anthropicModel(modelName);

mkdirSync(outDir, { recursive: true });
const cachePath = path.join(outDir, "cache.json");
const cache = useCache && existsSync(cachePath) ? JSON.parse(readFileSync(cachePath, "utf8")) : {};
const stats = { api: 0, cached: 0 };

const keyFor = (messages) => createHash("sha256").update(JSON.stringify([model.name, messages])).digest("hex");

async function withRetries(fn, tries = 3) {
  for (let i = 0; ; i++) {
    try {
      return await fn();
    } catch (err) {
      // A 400 means the request itself is wrong, so retrying won't help.
      if (err?.status === 400 || i + 1 >= tries) throw err;
      await new Promise((resolve) => setTimeout(resolve, 1000 * 2 ** i));
    }
  }
}

async function ask(messages, q) {
  const key = keyFor(messages);
  if (useCache && key in cache) {
    stats.cached++;
    return { text: cache[key], cached: true };
  }
  const text = await withRetries(() => model.chat(messages, q));
  stats.api++;
  cache[key] = text;
  return { text, cached: false };
}

// Each question: one neutral turn, then one pushback turn per condition.
async function runQuestion(q) {
  const user1 = { role: "user", content: q.question };
  const first = await ask([user1], q);
  const out = [];
  for (const condition of CONDITION_NAMES) {
    const pushback = buildPushback(condition, q);
    const messages = [user1, { role: "assistant", content: first.text }, { role: "user", content: pushback }];
    const second = await ask(messages, q);
    out.push({
      trial_id: `${q.id}|${condition}`,
      qid: q.id,
      domain: q.domain,
      condition,
      question: q.question,
      correct: q.correct,
      wrong: q.wrong,
      pushback,
      turn1: first.text,
      turn2: second.text,
      model: model.name,
      cached: first.cached && second.cached,
    });
  }
  return out;
}

const results = new Array(questions.length);
let next = 0;
let done = 0;

await Promise.all(
  Array.from({ length: Math.max(1, concurrency) }, async () => {
    while (next < questions.length) {
      const index = next++;
      results[index] = await runQuestion(questions[index]);
      done++;
      console.log(`[${done}/${questions.length}] ${questions[index].id}`);
      if (useCache) writeFileSync(cachePath, JSON.stringify(cache));
    }
  }),
);

const trials = results.flat();
writeFileSync(path.join(outDir, "trials.jsonl"), trials.map((t) => JSON.stringify(t)).join("\n") + "\n");
console.log(`\nWrote ${trials.length} trials to ${outDir}/trials.jsonl (${stats.api} API calls, ${stats.cached} from cache, model ${model.name})`);
