import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { aiUsageQuery } from "../src/ai-usage-query.ts";
import { qwenUsage } from "../src/qwen-usage.ts";

test("用量账本：聚合已知用量并单列未知记录", () => {
  const dir = mkdtempSync(join(tmpdir(), "usage-hub-"));
  try {
    const file = join(dir, "records.jsonl");
    writeFileSync(
      file,
      [
        JSON.stringify({ t: Date.parse("2026-12-28T01:00:00Z"), file: "a", entry: "1", provider: "openai", model: "gpt", purpose: "chat", status: "ok", usage: { input: 10, output: 5, cacheRead: 2, cacheWrite: 1 } }),
        JSON.stringify({ t: Date.parse("2026-12-28T02:00:00Z"), file: "a", entry: null, provider: "openai", model: "gpt", purpose: "chat", status: "interrupted" }),
      ].join("\n"),
    );
    const result = aiUsageQuery(file);
    assert.equal(result.totalKnown.requests, 1);
    assert.equal(result.totalKnown.total, 18);
    assert.deepEqual(result.unknown, { requests: 1, noUsage: 0, interrupted: 1 });
    assert.equal(result.records.items[1].entry, null);
    assert.equal(result.records.items[1].usage, null);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("Qwen 用量：只扫描 qwen Token Plan 会话元数据", () => {
  const dir = mkdtempSync(join(tmpdir(), "usage-hub-qwen-"));
  try {
    mkdirSync(join(dir, "sessions", "project"), { recursive: true });
    writeFileSync(
      join(dir, "sessions", "project", "a.jsonl"),
      JSON.stringify({ message: { role: "assistant", provider: "qwen-token-plan", model: "qwen-max", timestamp: Date.now(), usage: { input: 20, output: 10, cacheRead: 4, cacheWrite: 0 } } }),
    );
    const result = qwenUsage(dir);
    assert.equal(result.days.length, 1);
    assert.equal(result.days[0].requests, 1);
    assert.equal(result.days[0].total, 34);
    assert.equal(result.models[0].model, "qwen-max");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
