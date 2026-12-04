"use client";

import Image from "next/image";
import { Plus } from "lucide-react";
import type { Product } from "@/types/database";
import { useCartStore } from "@/store/cartStore";
import { useUiStore } from "@/store/uiStore";
import { useIsSoldOut } from "@/lib/useSoldOut";
import { isOrderingEnabled, ORDERING_SOON } from "@/lib/ordering";
import { Display } from "@/components/Display";
import { flyToCart } from "./flyToCart";

// Drinks as one fridge shelf: the drink photos share the same tiled background, so they sit side by side
// in a single charcoal "fridge" frame instead of four big cards. One swipeable row on phones, 4 columns from md up.
// Tall photos: public/images/menu/<slug>-tall.jpg (scripts/export-menu-photos.mjs); falls back to the card photo.
const tallPhoto = (p: Product) => p.image_url?.replace(/\.jpg$/, "-tall.jpg") ?? null;

function DrinkTile({ product }: { product: Product }) {
  const addItem = useCartStore((s) => s.addItem);
  const notifyAdded = useUiStore((s) => s.notifyAdded);
  const soldOut = useIsSoldOut(product.id);
  const photo = tallPhoto(product);

  return (
    <li className={`flex flex-col shrink-0 w-[42%] snap-start md:w-auto ${soldOut ? "opacity-60" : ""}`}>
      <div className="relative aspect-[3/4] overflow-hidden rounded-lg border-2 border-charcoal bg-wine/40">
        {photo && (
          <Image
            src={photo}
            alt={`${product.name}, ${product.weight_label ?? ""}`.trim().replace(/,$/, "")}
            fill
            sizes="(min-width: 1152px) 260px, (min-width: 768px) 23vw, 45vw"
            className="object-cover"
          />
        )}
      </div>
      {/* The shelf edge under each bottle. */}
      <div aria-hidden className="h-1.5 -mx-2 md:-mx-3 rounded-full bg-sand/25" />
      <div className="mt-3 flex items-end justify-between gap-2 text-sand">
        <div className="min-w-0">
          <h4 className="font-display text-lg md:text-2xl leading-none tracking-wide">
            <Display>{product.name}</Display>
          </h4>
          <p className="mt-1 font-nunito font-black text-base leading-none">
            {product.price} <span className="text-xs font-bold">LEI</span>
            {product.weight_label && (
              <span className="ml-1.5 font-mono text-[10px] font-normal text-sand/70">{product.weight_label}</span>
            )}
          </p>
        </div>
        {soldOut ? (
          <span className="shrink-0 font-display text-sm tracking-wide border-2 border-dashed border-sand rounded-md px-2 py-1">
            <Display>EPUIZAT</Display>
          </span>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              addItem(product);
              notifyAdded(product.name);
              flyToCart(e.currentTarget);
            }}
            aria-label={isOrderingEnabled() ? `Adaugă ${product.name} în coș` : `${product.name}: ${ORDERING_SOON}`}
            className="shrink-0 grid place-items-center w-11 h-11 rounded-full bg-sand text-wine border-2 border-charcoal shadow-[2px_2px_0px_0px_var(--color-charcoal)] hover:bg-wine hover:text-sand active:translate-y-px transition-colors"
          >
            <Plus className="w-5 h-5 stroke-[3]" />
          </button>
        )}
      </div>
    </li>
  );
}

export default function DrinkShelf({ products }: { products: Product[] }) {
  return (
    <div className="rounded-2xl border-4 border-charcoal bg-charcoal p-4 md:p-6 shadow-[5px_5px_0px_0px_var(--color-wine)]">
      <p className="mb-4 font-mono text-xs font-bold tracking-widest text-sand/80">RECI, DIN FRIGIDER<span className="md:hidden"> · GLISEAZĂ →</span></p>
      <ul className="brand-scroll -mx-4 px-4 pb-2 flex gap-4 overflow-x-auto snap-x snap-mandatory md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-4 md:gap-6 md:overflow-visible">
        {products.map((p) => (
          <DrinkTile key={p.id} product={p} />
        ))}
      </ul>
    </div>
  );
}
