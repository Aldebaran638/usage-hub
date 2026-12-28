// Public data contract shared by usage adapters and the platform. No credentials or chat content.

export interface UsageRecord {
  t: number;
  file: string;
  entry: string | null;
  provider: string;
  model: string;
  purpose: "chat" | "plan" | "execute" | "compact";
  status: "ok" | "no-usage" | "interrupted";
  usage?: { input: number; output: number; cacheRead: number; cacheWrite: number; reasoning?: number | null } | null;
}

export interface CockpitSnapshot {
  running: boolean;
  accounts: {
    id: string;
    email: string;
    plan: string | null;
    membership: "active" | "paused" | "outside";
    requiresReauth: boolean;
    hourlyPercent: number | null;
    weeklyPercent: number | null;
    quotaFailed: boolean;
  }[];
}

export interface QuotaCurvePoint {
  at: number;
  usedPercent: number;
}

export interface QuotaMeter {
  key: "fiveHour" | "week" | "month";
  label: string;
  limitMicroCents: number;
  usedMicroCents: number;
  projectedExtraMicroCents: number;
  remainingMicroCents: number | null;
  remainingPercent: number | null;
  startsAt: string | null;
  resetsAt: string | null;
  elapsedHours: number | null;
  burnMicroCentsPerHour: number | null;
  etaHours: number | null;
  hoursToReset: number | null;
  risk: "ok" | "warn" | "exhausted" | "unknown";
  riskLabel: string;
  costPerMillionWeightedUsd: number | null;
  projected: boolean;
  curve?: QuotaCurvePoint[];
}

export interface QuotaAuto {
  enabled?: boolean;
  stopped?: boolean;
  intervalMs?: number;
  reason?: string;
  message?: string;
  stoppedAt?: string | null;
  lastAttemptAt?: string | null;
  lastSuccessAt?: string | null;
  consecutiveFailures?: number;
  lastError?: string | null;
  credentialStamp?: number;
}

export interface QuotaOpenCode {
  channel: "opencode-go";
  status: "never" | "ok" | "signed-out" | "error";
  message?: string;
  observedAt: string | null;
  fetchedAt: string | null;
  product?: string | null;
  resumability?: string | null;
  termEndsAt?: string | null;
  cancelAtPeriodEnd?: boolean;
  meters: QuotaMeter[];
  dirty: boolean;
  nextAllowedAt: string | null;
  breakerUntil: string | null;
  sampleCount: number;
  auto?: QuotaAuto;
}

export interface QuotaCockpitAccount {
  id: string;
  plan: string | null;
  membership: "active" | "paused" | "outside";
  requiresReauth: boolean;
  quotaFailed: boolean;
  hourlyPercent: number | null;
  weeklyPercent: number | null;
  hourlyBurnPerHour: number | null;
  weeklyBurnPerHour: number | null;
  hourlyEtaHours: number | null;
  weeklyEtaHours: number | null;
  nextAllowedAt: string | null;
  breakerUntil: string | null;
}

export interface QuotaCockpit {
  channel: "cockpit";
  status: "never" | "ok" | "unavailable";
  message?: string;
  observedAt: string | null;
  accounts: QuotaCockpitAccount[];
}

export interface QuotaLocal {
  totalTokensKnown: number;
  weightedTokens: number;
  requests: number;
  todayTokens: number;
  todayWeightedTokens: number;
  lastAt: string | null;
  weights: { input: number; output: number; cacheRead: number; cacheWrite: number };
}

export interface QuotaChannel {
  key: string;
  label: string;
  kind: "metered" | "unlimited" | "reserved";
  status: string;
  detail?: string;
}

export interface QuotaCodexModel {
  model: string;
  total: number;
  samples: number;
  perPoint: number | null;
  tokens: { input: number; cacheRead: number; cacheWrite: number; output: number; reasoning: number };
  weights: { input: 1; cacheRead: number | null; cacheWrite: number | null; output: number | null } | null;
}

export interface QuotaCodex {
  at: number;
  plan: string;
  error?: boolean;
  meters: {
    duration: number;
    reset: number;
    used: number;
    rate: number;
    eta: number | null;
    curve?: QuotaCurvePoint[];
    models: QuotaCodexModel[];
  }[];
  windows?: {
    start: number;
    reset: number;
    at: number;
    used: number;
    equivalent: number;
    perPoint: number;
    samples: number;
    complete: boolean;
  }[];
}

export interface QuotaView {
  codex?: QuotaCodex;
  generatedAt: string;
  local: QuotaLocal;
  opencode: QuotaOpenCode;
  cockpit: QuotaCockpit;
  channels: QuotaChannel[];
}
