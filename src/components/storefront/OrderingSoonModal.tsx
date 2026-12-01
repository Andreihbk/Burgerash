"use client";

import { useEffect, useRef } from "react";
import { Clock, MapPin, Navigation, Phone, X } from "lucide-react";
import { useUiStore } from "@/store/uiStore";
import { CONTACT, scheduleLines } from "@/lib/hours";
import { GOOGLE_MAPS_URL, SITE_ADDRESS } from "@/lib/site";
import { ORDERING_SOON } from "@/lib/ordering";
import { Display } from "@/components/Display";

/**
 * While online ordering is off (NEXT_PUBLIC_ORDERING_ENABLED != "true"), every "Adaugă" opens this instead of
 * adding to the cart: online orders are coming, the shop is open, here is how to get there.
 */
export default function OrderingSoonModal() {
  const open = useUiStore((s) => s.orderingSoonOpen);
  const close = useUiStore((s) => s.closeOrderingSoon);
  const primaryRef = useRef<HTMLAnchorElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  // Escape closes, focus goes to the main button and returns to the opener, Tab stays inside, page scroll locked.
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    primaryRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key !== "Tab" || !dialogRef.current) return;
      const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>("a[href], button"));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      opener?.focus();
    };
  }, [open, close]);

  if (!open) return null;
  const phoneHref = CONTACT.phone ? `tel:${CONTACT.phone.replace(/[^\d+]/g, "")}` : null;

  return (
    <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-4">
      <button type="button" aria-label="Închide" tabIndex={-1} onClick={close} className="absolute inset-0 bg-charcoal/60" />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="soon-title"
        className="animate-toast-in relative w-full max-w-md rounded-2xl border-4 border-charcoal bg-wine text-sand p-6 sm:p-8 shadow-[6px_6px_0px_0px_var(--color-charcoal)]"
      >
        <button
          type="button"
          onClick={close}
          aria-label="Închide"
          className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full text-sand/80 hover:bg-sand/10 hover:text-sand"
        >
          <X className="h-6 w-6" />
        </button>

        <p className="font-mono text-xs font-bold tracking-widest text-sand/80">TE AȘTEPTĂM LA GEAM</p>
        <h2 id="soon-title" className="mt-2 pr-8 font-display text-4xl sm:text-5xl leading-[0.95] tracking-wide">
          <Display>{ORDERING_SOON.toUpperCase()}</Display>
        </h2>
        <p className="mt-4 font-nunito text-base font-semibold text-sand/90">
          Până atunci, burgerii se fac la geam, pe loc. Treci pe la noi.
        </p>

        <ul className="mt-5 space-y-2 font-nunito text-sm font-bold">
          <li className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0" aria-hidden />
            {SITE_ADDRESS.line}
          </li>
          <li className="flex items-center gap-2">
            <Clock className="h-4 w-4 shrink-0" aria-hidden />
            {scheduleLines().map((l) => `${l.label}: ${l.hours}`).join(" · ")}
          </li>
          {phoneHref && CONTACT.phone && (
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0" aria-hidden />
              <a href={phoneHref} className="underline underline-offset-2">
                {CONTACT.phone}
              </a>
            </li>
          )}
        </ul>

        <a
          ref={primaryRef}
          href={GOOGLE_MAPS_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={close}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg border-2 border-charcoal bg-sand px-6 py-4 font-display text-2xl tracking-wide text-wine shadow-[4px_4px_0px_0px_var(--color-charcoal)] hover:bg-charcoal hover:text-sand transition-colors"
        >
          <Navigation className="h-5 w-5" aria-hidden />
          <Display>DU-MĂ ACOLO</Display>
        </a>
        <button
          type="button"
          onClick={close}
          className="mt-3 w-full min-h-11 font-nunito text-sm font-extrabold underline underline-offset-4 text-sand/80 hover:text-sand"
        >
          Înapoi la meniu
        </button>
      </div>
    </div>
  );
}
