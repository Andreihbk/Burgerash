// Pre-launch switch. Online ordering is on ONLY when NEXT_PUBLIC_ORDERING_ENABLED is exactly "true".
// NEXT_PUBLIC_ vars are inlined at build time, so changing it in Vercel needs a redeploy.
// The same flag gates the storefront UI and /api/orders (server-side). Staff apps are not affected.

// Since 2026-12-01 the shop is OPEN (walk-in at the window); only online ordering waits for launch.
export const ORDERING_CLOSED_BANNER = "Livrarea și comenzile online vin în curând. Până atunci, te așteptăm la geam.";

/** Short form: tooltips on the add buttons, the toast and the locked checkout button. */
export const ORDERING_SOON = "Comenzile online vin în curând";

export function isOrderingEnabled(): boolean {
  return process.env.NEXT_PUBLIC_ORDERING_ENABLED === "true";
}
