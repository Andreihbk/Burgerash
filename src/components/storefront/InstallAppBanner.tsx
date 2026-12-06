"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { APP_INSTALL_PATH } from "@/lib/site";

const DISMISS_KEY = "burgerash-install-banner-closed";
const noopSubscribe = () => () => {};

/** Show only on a normal browser visit that has not closed the banner before (never inside the installed app). */
function shouldShow(): boolean {
  const installed =
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (installed) return false;
  try {
    return localStorage.getItem(DISMISS_KEY) !== "1";
  } catch {
    return true;
  }
}

/**
 * Thin strip under the header, phones only: points to /aplicatie. Closing it hides it for good on that phone.
 * Rendered in the server HTML (server snapshot = true) so it does not push the hero down after hydration (CLS);
 * the installed app hides it with CSS before any JS runs, and a closed banner is removed on the client.
 */
export default function InstallAppBanner() {
  const eligible = useSyncExternalStore(noopSubscribe, shouldShow, () => true);
  const [closed, setClosed] = useState(false);
  if (!eligible || closed) return null;

  const close = () => {
    setClosed(true);
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // private mode: it just comes back next visit
    }
  };

  return (
    <div className="md:hidden [@media(display-mode:standalone)]:hidden flex items-center bg-charcoal text-sand font-nunito text-sm font-bold">
      <Link href={APP_INSTALL_PATH} className="flex-1 min-h-11 flex items-center px-4 underline-offset-2 hover:underline">
        Pune Burgerash pe telefon, ca aplicație →
      </Link>
      <button type="button" onClick={close} aria-label="Închide" className="grid place-items-center size-11 shrink-0 text-sand/75 hover:text-sand">
        <X className="w-4 h-4" aria-hidden />
      </button>
    </div>
  );
}
