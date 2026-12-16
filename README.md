# `llm-api-pricing-and-cache-math`

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

Zero-dependency TypeScript formulas and a live December 2026 multi-provider pricing snapshot for auditing **blended LLM API costs**, **prompt-caching break-even rates**, and **flat-rate coding subscription vs. pay-per-token thresholds**.

Live daily-updated multi-provider rates across 870+ LLM models and 2,800+ provider offers are maintained at **[AIPriceChart](https://aipricechart.com/models)** ([Provider Directory](https://aipricechart.com/providers)).

## Why List Input Price Misleads Engineering Budgets

Across live default-tier offers captured on **December 16, 2026** (`data/live-dispersion-2026-12-16.json`):

| Model | Tracked Providers | Min Input ($/1M) | Max Input ($/1M) | Cache-Read Asymmetry |
| :--- | :---: | :---: | :---: | :--- |
| `deepseek-v4.1-flash` | 27 | $0.0500 (OpenRouter) | $0.3000 (Vertex/Azure/Direct) | $0.003–$0.030/1M |
| `glm-5.3` | 26 | $0.0697 (OpenRouter) | $2.8000 (SambaNova) | $0.069–$0.325/1M |
| `gpt-oss-120b` | 19 | $0.0300 (CoreWeave) | $0.3500 (Cerebras/Cloudflare) | $0.015 (Fireworks) vs $0.15–$0.35 |
| `deepseek-r1` | 11 | $0.5000 (DeepInfra) | $3.0000 (Fireworks/Together) | $0.14 (DeepSeek Direct) vs $1.35 (Bedrock) |
| `deepseek-v3.2` | 10 | $0.2600 (DeepInfra) | $0.9000 (Featherless) | $0.028 (DeepSeek Direct, -90%) vs $0.74 (Bedrock, 0%) |

On agent workloads with **85% prompt cache hit rates** (10M input / 0.5M output), `deepseek-v3.2` on DeepSeek Direct (**$0.86**) beats DeepInfra (**$1.69**) by **49%** despite having a slightly higher uncached headline price (`$0.28` vs `$0.26`).

## Usage

```ts
import { rankProviders, computeFlatPlanBreakEvenInput1M } from "./src/index.ts";

const ranked = rankProviders(
  [
    { provider: "deepseek-direct", inputPer1MUsd: 0.28, outputPer1MUsd: 0.40, cacheReadPer1MUsd: 0.028 },
    { provider: "deepinfra", inputPer1MUsd: 0.26, outputPer1MUsd: 0.38, cacheReadPer1MUsd: 0.13 },
    { provider: "aws-bedrock", inputPer1MUsd: 0.74, outputPer1MUsd: 2.22, cacheReadPer1MUsd: 0.74 },
  ],
  { inputTokensPer1M: 10, outputTokensPer1M: 0.5, cacheHitRate: 0.85 }
);
console.log(ranked);
```

## Related Open-Source Tools

- **Live Model & Provider Index**: [aipricechart.com/models](https://aipricechart.com/models)
- **MIT MCP Server (`aipricechart-mcp`)**: [`usoftglobal/skillflare-open-ecosystem`](https://github.com/usoftglobal/skillflare-open-ecosystem/tree/main/mcp-servers/packages/aipricechart-mcp)

## License

MIT
