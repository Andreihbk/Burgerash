import type { MetadataRoute } from "next";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

// Web app manifest: makes the site installable ("Install app" on Android/desktop Chrome, "Add to Home Screen"
// on iPhone). No service worker on purpose: menu, prices and staff screens must always be live, never cached.
// Icons: public/icons (wine background, sand burger mark). Brand tokens only.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: SITE_NAME,
    short_name: SITE_NAME,
    description: SITE_DESCRIPTION,
    lang: "ro",
    dir: "ltr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#790D20",
    theme_color: "#790D20",
    categories: ["food", "shopping"],
    // Long-press the app icon (Android): jump straight to a section.
    shortcuts: [
      { name: "Meniu", url: "/#meniu", icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }] },
      { name: "Locație", url: "/#locatie", icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }] },
    ],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
