"use client";

import { Plus, SlidersHorizontal } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { useUiStore } from "@/store/uiStore";
import { useIsSoldOut } from "@/lib/useSoldOut";
import type { Product } from "@/types/database";
import { Display } from "@/components/Display";
import { flyToCart } from "./flyToCart";
import { isOrderingEnabled, ORDERING_SOON } from "@/lib/ordering";

// The only client part of a product card: add to cart / open the customize modal.
export default function ProductActions({ product, customizable }: { product: Product; customizable: boolean }) {
  const addItem = useCartStore((s) => s.addItem);
  const notifyAdded = useUiStore((s) => s.notifyAdded);
  const openCustomize = useUiStore((s) => s.openCustomize);

  const soldOut = useIsSoldOut(product.id);

  if (soldOut) {
    return (
      <span className="inline-flex min-h-11 items-center border-2 border-dashed border-wine px-4 py-2.5 rounded-lg font-display text-lg tracking-wide text-wine">
        <Display>EPUIZAT</Display>
      </span>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {customizable && (
        <button
          type="button"
          onClick={() => openCustomize(product)}
          className="disabled:opacity-50 disabled:pointer-events-none bg-sand text-charcoal border-2 border-charcoal px-3 py-2.5 rounded-lg font-display text-base flex items-center gap-1 hover:bg-charcoal hover:text-sand transition-colors"
          title="Personalizează ingredientele"
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span><Display>EXTRA</Display></span>
        </button>
      )}

      <button
        type="button"
        onClick={(e) => {
          addItem(product);
          notifyAdded(product.name);
          flyToCart(e.currentTarget);
        }}
        aria-describedby={isOrderingEnabled() ? undefined : `soon-${product.id}`}
        className="group/add relative disabled:opacity-50 disabled:pointer-events-none bg-wine text-sand border-2 border-charcoal px-4 py-2.5 rounded-lg font-display text-lg flex items-center gap-1.5 shadow-[2px_2px_0px_0px_var(--color-charcoal)] hover:bg-charcoal active:translate-y-[1px] transition-all"
      >
        <Plus className="w-5 h-5 stroke-[3]" />
        <span><Display>ADAUGĂ</Display></span>
        {!isOrderingEnabled() && (
          // Tooltip on hover/focus while online ordering is not live yet.
          <span
            id={`soon-${product.id}`}
            role="tooltip"
            className="pointer-events-none absolute bottom-full right-0 mb-2 w-max max-w-[220px] rounded-md border-2 border-charcoal bg-charcoal px-2.5 py-1.5 font-nunito text-xs font-bold normal-case tracking-normal text-sand opacity-0 transition-opacity group-hover/add:opacity-100 group-focus-visible/add:opacity-100"
          >
            {ORDERING_SOON}
          </span>
        )}
      </button>
    </div>
  );
}
