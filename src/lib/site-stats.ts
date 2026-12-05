import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { isSupabaseConfigured } from "@/lib/supabase";

// Owner-only website stats (/admin/stats): visits from the Vercel Web Analytics API and a speed test
// from the Google PageSpeed Insights API. All keys are server-only env vars (see .env.example).
// No order or sales data here.

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://www.burgerash.ro";

/** Emails allowed to open /admin/stats (STATS_ALLOWED_EMAILS, comma-separated). Empty = nobody (fails closed). */
export function allowedStatsEmails(): string[] {
  return (process.env.STATS_ALLOWED_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

/** True only for a signed-in Supabase user whose email is on the list. proxy.ts already requires a session. */
export async function isStatsOwner(): Promise<boolean> {
  // Temporary: STATS_PUBLIC=true lets anyone with the link see it (see proxy.ts). Off by default.
  if (process.env.STATS_PUBLIC === "true") return true;
  const allowed = allowedStatsEmails();
  if (!isSupabaseConfigured || allowed.length === 0) return false;
  const store = await cookies();
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => store.getAll(),
      // Server components cannot set cookies; proxy.ts refreshes the session.
      setAll: () => {},
    },
  });
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const email = user?.email?.toLowerCase();
  return Boolean(email && allowed.includes(email));
}

// ---------- Visits (Vercel Web Analytics API) ----------

export type VisitRow = { label: string; pageviews: number; visitors: number };
export type DayRow = { day: string; pageviews: number; visitors: number };
export type VisitStats =
  | { ok: true; days: DayRow[]; pages: VisitRow[]; referrers: VisitRow[]; devices: VisitRow[]; countries: VisitRow[] }
  | { ok: false; reason: "config" | "error"; detail?: string };

type Dimension = "day" | "requestPath" | "referrerHostname" | "deviceType" | "country";

async function aggregate(by: Dimension, since: Date, until: Date, limit = 10): Promise<Record<string, unknown>[]> {
  const params = new URLSearchParams({
    projectId: process.env.VERCEL_ANALYTICS_PROJECT_ID!,
    by,
    since: since.toISOString(),
    until: until.toISOString(),
    limit: String(limit),
  });
  const teamId = process.env.VERCEL_ANALYTICS_TEAM_ID;
  if (teamId) params.set("teamId", teamId);
  const res = await fetch(`https://api.vercel.com/v1/query/web-analytics/visits/aggregate?${params}`, {
    headers: { Authorization: `Bearer ${process.env.VERCEL_ANALYTICS_TOKEN}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Vercel ${res.status}`);
  const body = (await res.json()) as { data?: Record<string, unknown>[] };
  return body.data ?? [];
}

const num = (v: unknown) => (typeof v === "number" ? v : Number(v) || 0);

function toRows(rows: Record<string, unknown>[], key: Dimension): VisitRow[] {
  return rows
    .map((r) => ({ label: String(r[key] || "(direct)"), pageviews: num(r.pageviews), visitors: num(r.visitors) }))
    .sort((a, b) => b.pageviews - a.pageviews);
}

export async function getVisitStats(daysBack = 30): Promise<VisitStats> {
  if (!process.env.VERCEL_ANALYTICS_TOKEN || !process.env.VERCEL_ANALYTICS_PROJECT_ID) {
    return { ok: false, reason: "config" };
  }
  const until = new Date();
  const since = new Date(until.getTime() - daysBack * 24 * 60 * 60 * 1000);
  try {
    const [days, pages, referrers, devices, countries] = await Promise.all([
      aggregate("day", since, until, 100),
      aggregate("requestPath", since, until),
      aggregate("referrerHostname", since, until),
      aggregate("deviceType", since, until),
      aggregate("country", since, until, 5),
    ]);
    return {
      ok: true,
      days: days
        .map((r) => ({ day: String(r.timestamp ?? "").slice(0, 10), pageviews: num(r.pageviews), visitors: num(r.visitors) }))
        .sort((a, b) => a.day.localeCompare(b.day)),
      pages: toRows(pages, "requestPath"),
      referrers: toRows(referrers, "referrerHostname"),
      devices: toRows(devices, "deviceType"),
      countries: toRows(countries, "country"),
    };
  } catch (e) {
    return { ok: false, reason: "error", detail: e instanceof Error ? e.message : undefined };
  }
}

// ---------- Speed test (Google PageSpeed Insights API) ----------

export type SpeedResult = {
  strategy: "mobile" | "desktop";
  ok: boolean;
  scores?: { performance: number; accessibility: number; seo: number; bestPractices: number };
  metrics?: { label: string; value: string }[];
  error?: string;
};

const METRICS: [string, string][] = [
  ["largest-contentful-paint", "LCP (încărcare)"],
  ["total-blocking-time", "TBT (blocare)"],
  ["cumulative-layout-shift", "CLS (sărituri)"],
  ["first-contentful-paint", "FCP (primul conținut)"],
];

type PsiBody = {
  lighthouseResult?: {
    categories?: Record<string, { score: number | null }>;
    audits?: Record<string, { displayValue?: string }>;
  };
};

export async function runSpeedTest(strategy: "mobile" | "desktop"): Promise<SpeedResult> {
  const params = new URLSearchParams({ url: `${SITE}/`, strategy });
  for (const c of ["performance", "accessibility", "seo", "best-practices"]) params.append("category", c);
  const key = process.env.PAGESPEED_API_KEY;
  if (key) params.set("key", key);
  try {
    const res = await fetch(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${params}`, { cache: "no-store" });
    if (!res.ok) return { strategy, ok: false, error: res.status === 429 ? "Prea multe teste azi (lipsește cheia?)" : `Google ${res.status}` };
    const body = (await res.json()) as PsiBody;
    const cat = body.lighthouseResult?.categories ?? {};
    const audits = body.lighthouseResult?.audits ?? {};
    const score = (k: string) => Math.round((cat[k]?.score ?? 0) * 100);
    return {
      strategy,
      ok: true,
      scores: {
        performance: score("performance"),
        accessibility: score("accessibility"),
        seo: score("seo"),
        bestPractices: score("best-practices"),
      },
      metrics: METRICS.map(([id, label]) => ({ label, value: audits[id]?.displayValue ?? "–" })),
    };
  } catch {
    return { strategy, ok: false, error: "Testul nu a răspuns" };
  }
}
