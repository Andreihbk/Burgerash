"use client";

import { useEffect } from "react";
import { MENU_TOP_ID, stickyOffset } from "./layout";

const LAUNCH_KEY = "burgerash-app-launched";

/**
 * Installed app only (home-screen icon): whoever installed it already knows us, so the app opens on the menu
 * instead of the hero. Once per launch (sessionStorage), so "Înapoi la meniu" from another page keeps the scroll.
 * Also lines up the app shortcuts (/#meniu, /#locatie) under the sticky header. The normal website is unchanged.
 */
export default function AppLaunch() {
  useEffect(() => {
    if (!window.matchMedia("(display-mode: standalone)").matches) return;
    const hash = window.location.hash.slice(1);
    try {
      if (!hash && sessionStorage.getItem(LAUNCH_KEY)) return;
      sessionStorage.setItem(LAUNCH_KEY, "1");
    } catch {
      // private mode: just open on the menu
    }
    const target = document.getElementById(hash || MENU_TOP_ID);
    if (!target) return;
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - stickyOffset(12), behavior: "auto" });
  }, []);

  return null;
}
