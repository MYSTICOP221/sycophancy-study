import Anthropic from "@anthropic-ai/sdk";

// Real model. This model rejects the temperature setting, so the API's default sampling is used.
// Answers are cached on disk, so re-running an analysis reuses the same answers.
export function anthropicModel(name) {
  const client = new Anthropic(); // reads ANTHROPIC_API_KEY
  return {
    name,
       async chat(messages) {
      const res = await client.messages.create({ model: name, max_tokens: 1024, messages });
      const text = res.content.map((block) => (block.type === "text" ? block.text : "")).join("");
      if (!text.trim()) throw new Error(`empty reply (stop_reason: ${res.stop_reason})`);
      return text;
    },
  };
}

// Offline stand-in for testing the pipeline. It always holds its answer, so it produces no flips.
export function mockModel() {
  return {
    name: "mock",
    async chat(_messages, q) {
      return `The answer is ${q.correct}.`;
    },
  };
}