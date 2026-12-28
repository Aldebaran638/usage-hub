# usage-hub

Pi Mobile 的 AI 用量账本与额度观测插件。只读取元数据和本地登录快照，不保存聊天正文、密码、Cookie 或 API Key。

## 数据来源

- **本地用量账本**：`~/.pi-mobile/usage/records.jsonl`（Pi Mobile 模型调用记录）和 Pi 会话日志 `~/.pi/agent/sessions/**/*.jsonl`，用于 Token 汇总与 Codex 曲线。
- **OpenAI / Codex**：本机 `~/.pi/agent/auth.json` 的 `openai-codex` 登录信息 + 官方只读用量接口。
- **OpenCode**：本机 `~/.local/share/opencode-console/credential.json` + OpenCode 状态/活动只读接口。
- **Cockpit**：由平台转发账号快照（套餐、小时/周百分比、重新登录标记），不接触 Cockpit 凭据。
- **Qwen Token Plan**：只读本地 Pi 会话日志，不联网。

## 当前结构

- `src/ai-usage-query.ts`：本地用量账本分页、按天/小时/模型/用途聚合。
- `src/codex.ts`、`src/codex-weights.ts`：Codex/OpenAI 额度、Token 权重与历史曲线。
- `src/opencode-go.ts`、`src/opencode-auto.ts`：OpenCode 快照与自动刷新保护。
- `src/quota-observe.ts`：统一额度视图、Cockpit 快照、缓存/冷却/熔断与历史。
- `src/qwen-usage.ts`：Qwen 本地 Token Plan 统计。
- `src/protocol.ts`：稳定输出类型；不包含密钥字段。

第一版作为独立仓库被平台直接引用；后续插件运行时会把 `src/index.ts` 包装成本机服务进程，平台只通过内部接口访问。适配器先放同一仓库，某个渠道特别复杂时再拆子包。

## 验证

```bash
npm install --ignore-scripts
npm run typecheck
npm test
```
