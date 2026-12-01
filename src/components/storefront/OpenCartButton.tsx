"use client";

import { useCartStore } from "@/store/cartStore";
import { useUiStore } from "@/store/uiStore";
import { isOrderingEnabled } from "@/lib/ordering";

export default function OpenCartButton({ className, children }: { className: string; children: React.ReactNode }) {
  const openCart = useCartStore((s) => s.openCart);
  const openOrderingSoon = useUiStore((s) => s.openOrderingSoon);
  // Before launch: explain (modal with directions) instead of opening an empty cart.
  return (
    <button type="button" onClick={isOrderingEnabled() ? openCart : openOrderingSoon} className={className}>
      {children}
    </button>
  );
}
