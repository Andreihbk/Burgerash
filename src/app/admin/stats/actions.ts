"use server";

import { isStatsOwner, runSpeedTest, type SpeedResult } from "@/lib/site-stats";

// Runs mobile + desktop PageSpeed tests in parallel (~20-40 s). Owner-only, checked again here
// because a server action can be called directly.
export async function speedTestAction(): Promise<SpeedResult[] | null> {
  if (!(await isStatsOwner())) return null;
  return Promise.all([runSpeedTest("mobile"), runSpeedTest("desktop")]);
}
