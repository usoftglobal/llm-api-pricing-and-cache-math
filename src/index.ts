export interface ProviderRateCard {
  provider: string;
  inputPer1MUsd: number;
  outputPer1MUsd: number;
  cacheReadPer1MUsd: number;
  cacheWritePer1MUsd?: number;
  aggregatorTopUpFeePct?: number;
}

export interface AgentWorkload {
  inputTokensPer1M: number;
  outputTokensPer1M: number;
  cacheHitRate: number; // 0..1
  cacheWriteShareOfUncached?: number; // 0..1
}

export interface RankedProviderCost {
  provider: string;
  uncachedInputUsd: number;
  cachedInputUsd: number;
  outputUsd: number;
  effectiveTotalUsd: number;
  blendedPer1MInputEquivUsd: number;
}

export function computeWorkloadCost(
  rate: ProviderRateCard,
  workload: AgentWorkload
): RankedProviderCost {
  const hit = Math.min(1, Math.max(0, workload.cacheHitRate));
  const uncachedTokens = workload.inputTokensPer1M * (1 - hit);
  const cachedTokens = workload.inputTokensPer1M * hit;

  const writeShare = Math.min(1, Math.max(0, workload.cacheWriteShareOfUncached ?? 0));
  const writeRate = rate.cacheWritePer1MUsd ?? rate.inputPer1MUsd;

  const uncachedInputUsd =
    uncachedTokens * (1 - writeShare) * rate.inputPer1MUsd +
    uncachedTokens * writeShare * writeRate;
  const cachedInputUsd = cachedTokens * rate.cacheReadPer1MUsd;
  const outputUsd = workload.outputTokensPer1M * rate.outputPer1MUsd;

  const subtotal = uncachedInputUsd + cachedInputUsd + outputUsd;
  const effectiveTotalUsd = subtotal * (1 + (rate.aggregatorTopUpFeePct ?? 0) / 100);

  return {
    provider: rate.provider,
    uncachedInputUsd: Number(uncachedInputUsd.toFixed(4)),
    cachedInputUsd: Number(cachedInputUsd.toFixed(4)),
    outputUsd: Number(outputUsd.toFixed(4)),
    effectiveTotalUsd: Number(effectiveTotalUsd.toFixed(4)),
    blendedPer1MInputEquivUsd:
      workload.inputTokensPer1M > 0
        ? Number((effectiveTotalUsd / workload.inputTokensPer1M).toFixed(4))
        : 0,
  };
}

export function rankProviders(
  rates: ProviderRateCard[],
  workload: AgentWorkload
): RankedProviderCost[] {
  return rates
    .map((r) => computeWorkloadCost(r, workload))
    .sort((a, b) => a.effectiveTotalUsd - b.effectiveTotalUsd);
}

export function computeFlatPlanBreakEvenInput1M(
  monthlyPlanUsd: number,
  rate: ProviderRateCard,
  outputToInputRatio: number,
  cacheHitRate: number
): number {
  const unitCost = computeWorkloadCost(rate, {
    inputTokensPer1M: 1,
    outputTokensPer1M: outputToInputRatio,
    cacheHitRate,
  }).effectiveTotalUsd;
  if (unitCost <= 0) return Infinity;
  return Number((monthlyPlanUsd / unitCost).toFixed(2));
}
