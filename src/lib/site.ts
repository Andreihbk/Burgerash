// Public site identity for SEO (metadata, robots, sitemap, JSON-LD).
// Canonical domain is https://www.burgerash.ro. NEXT_PUBLIC_SITE_URL may override it (e.g. staging).

const DEFAULT_SITE_URL = "https://www.burgerash.ro";

function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  return (explicit || DEFAULT_SITE_URL).replace(/\/+$/, "");
}

export const SITE_URL = resolveSiteUrl();
export const SITE_NAME = "Burgerash";
export const SITE_TAGLINE = "Nu facem medium. Facem crustă.";
export const SITE_DESCRIPTION =
  "Burgerash: burgeri din carne proaspătă, făcuți pe loc în Sector 6, București (Strada Porumbacu 48). Comandă online pentru ridicare sau livrare, fără comisioane.";

/** Default <title> for the homepage: brand first (ranks for "burgerash"), then what + where (local searches). */
export const SITE_TITLE = `${SITE_NAME} | Burgeri în Sector 6, București`;

/**
 * Official profiles (Instagram, Facebook, Google Maps / Business Profile, Bolt Food...). Used as JSON-LD `sameAs`, which
 * helps Google tie them to this site. Add Facebook/TikTok here when they exist.
 */
export const INSTAGRAM_URL = "https://www.instagram.com/burgerash/";
/** Bolt Food store page (live since 2026-12-05). */
export const BOLT_FOOD_URL = "https://food.bolt.eu/ro-ro/325-bucharest/p/5393115-burgerash/";
export const SOCIAL_LINKS: readonly string[] = [INSTAGRAM_URL, BOLT_FOOD_URL];

/** Staff/internal routes: never indexed. */
export const PRIVATE_PATHS = ["/kitchen", "/dispatch", "/rider", "/admin", "/staff/", "/comanda/", "/api/"];

/** Physical location. Single source for the location section, footer, contact line and JSON-LD. */
export const SITE_ADDRESS = {
  street: "Strada Porumbacu 48",
  city: "București",
  sector: "Sector 6",
  /** One-line form for display. */
  line: "Strada Porumbacu 48, București",
} as const;

/** Looked up once on OpenStreetMap Nominatim (node 7104558483). No runtime geocoding. */
export const SITE_COORDS = { lat: 44.4563518, lng: 26.0509441 } as const;

/** Free-delivery radius drawn on the map. */
export const DELIVERY_RADIUS_KM = 1;

/** The shop's Google Maps place (has Directions). Used by DU-MĂ ACOLO and the footer. */
export const GOOGLE_MAPS_URL = "https://maps.app.goo.gl/oqvQu7YiSKh3umCD6";

/**
 * Delivery-app store pages. Secondary to our own ordering (no commission for us, cheaper for the customer).
 * null = not live yet: the button shows "în curând" and links nowhere. Paste the real store URL to switch it on.
 */
export const PARTNER_APPS: readonly { name: "Bolt Food"; url: string | null }[] = [{ name: "Bolt Food", url: BOLT_FOOD_URL }];

/** "Put Burgerash on your phone" page (install as an app, iPhone + Android steps). */
export const APP_INSTALL_PATH = "/aplicatie";

/**
 * Short link printed on the QR stickers (burgerash.ro/app). It redirects to APP_INSTALL_PATH (next.config.ts).
 * Never remove it: the stickers are already printed. Temporary redirect, so it can point to a store page later.
 */
export const APP_SHORT_PATH = "/app";

/**
 * Native app store pages. null = not live yet: the button shows "în curând" and links nowhere.
 * Paste the real store URL to switch it on.
 */
export const APP_STORES: readonly { name: "App Store" | "Google Play"; url: string | null }[] = [
  { name: "App Store", url: null },
  { name: "Google Play", url: null },
];
