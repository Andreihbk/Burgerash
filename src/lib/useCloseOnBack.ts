"use client";

import { useEffect, useRef } from "react";

const KEY = "burgerashOverlay";

/**
 * The phone's back button / back swipe closes an open overlay (cart, customize) instead of leaving the page.
 * Matters most in the installed app, where there is no browser back button. While the overlay is open, one extra
 * history entry with the same URL sits on top (Next's own state is copied into it), and back pops it.
 * onBack returns true to stay open and keep catching back (e.g. checkout goes back to the cart step first).
 */
export function useCloseOnBack(open: boolean, onBack: () => boolean | void) {
  const onBackRef = useRef(onBack);
  const openRef = useRef(open);
  useEffect(() => {
    onBackRef.current = onBack;
    openRef.current = open;
  });

  useEffect(() => {
    if (!open) return;
    const push = () => window.history.pushState({ ...window.history.state, [KEY]: true }, "");
    if (!window.history.state?.[KEY]) push();
    const onPop = () => {
      if (onBackRef.current() === true) push();
    };
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("popstate", onPop);
      // Closed from the page (X, backdrop, Escape): drop our extra entry so the next back works normally.
      // Deferred, and skipped if the overlay is open again or the page is navigating away.
      setTimeout(() => {
        if (!openRef.current && window.history.state?.[KEY]) window.history.back();
      }, 0);
    };
  }, [open]);
}
