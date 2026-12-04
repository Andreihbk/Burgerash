"use client";

import Image from "next/image";
import { Plus } from "lucide-react";
import { BurgerStamp } from "../BurgerStamp";
import { useCartStore } from "@/store/cartStore";
import { useUiStore } from "@/store/uiStore";
import { useIsSoldOut } from "@/lib/useSoldOut";
import type { Product } from "@/types/database";
import { Display } from "@/components/Display";
import { flyToCart } from "./flyToCart";
import { isOrderingEnabled, ORDERING_SOON } from "@/lib/ordering";
import ProductActions from "./ProductActions";
import { isCustomizable } from "./ids";
import { HOVER_PHOTOS } from "@/lib/menuPhotos";

// One product, rendered once (audit R3). Phones: compact tappable row (app-style list).
// md+: the photo card (sticker on its corner). The photo, name and description are shared; only the small price/action
// bits that differ between the two looks exist twice (md:hidden / hidden md:*).
export default function MenuItem({ product }: { product: Product }) {
  const addItem = useCartStore((s) => s.addItem);
  const notifyAdded = useUiStore((s) => s.notifyAdded);
  const openCustomize = useUiStore((s) => s.openCustomize);
  const soldOut = useIsSoldOut(product.id);
  const hoverPhoto = HOVER_PHOTOS[product.id];

  return (
    <li
      className={`relative group flex items-center gap-3 bg-sand border-2 border-charcoal rounded-xl p-2.5 pr-3 shadow-[3px_3px_0px_0px_var(--color-charcoal)] md:flex-col md:items-stretch md:gap-0 md:p-5 md:shadow-[5px_5px_0px_0px_var(--color-charcoal)] md:hover:translate-y-[-3px] md:transition-all ${soldOut ? "opacity-60 md:opacity-100" : ""}`}
    >
      {/* Phones: the whole row opens the product detail (customize modal). */}
      <button
        type="button"
        onClick={() => openCustomize(product)}
        className="md:hidden absolute inset-0 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-wine"
        aria-label={`Vezi ${product.name}, ${product.price} lei`}
      />

      {/* Product photo from the Dec 2026 shoot (public/images/menu), with the product's sticker stuck on its
          corner on md+. Products without a photo (nuggets, sauces) keep the sticker alone. */}
      <div className="relative shrink-0 w-[4.5rem] h-[4.5rem] md:w-full md:h-auto md:aspect-[4/3] md:mb-4">
        {product.image_url ? (
          <>
            <div className="relative h-full w-full overflow-hidden rounded-lg border-2 border-charcoal bg-wine/10">
              <Image
                src={product.image_url}
                alt={`${product.name}, fotografiat la Burgerash`}
                fill
                sizes="(min-width: 1280px) 22vw, (min-width: 768px) 45vw, 72px"
                className="object-cover md:transition-transform md:duration-500 md:group-hover:scale-[1.04]"
              />
              {hoverPhoto && (
                <Image
                  src={hoverPhoto}
                  alt=""
                  aria-hidden
                  fill
                  sizes="(min-width: 1280px) 22vw, 45vw"
                  className="hidden md:block object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:transition-none"
                />
              )}
            </div>
            <BurgerStamp
              product={product}
              className="hidden md:block absolute -right-3 -bottom-4 w-[30%] h-auto aspect-square rotate-[-8deg] group-hover:rotate-0 transition-transform duration-300 drop-shadow-[3px_3px_0px_rgba(51,36,32,0.35)]"
            />
          </>
        ) : (
          <div className="grid h-full w-full place-items-center rounded-lg bg-wine/10 border border-wine/20">
            <BurgerStamp
              product={product}
              className="h-16 w-16 md:h-36 md:w-36 rotate-[-6deg] md:group-hover:rotate-0 md:transition-transform md:duration-300 md:drop-shadow-[4px_4px_0px_rgba(51,36,32,0.25)]"
            />
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0 md:flex-none">
        <h4 className="font-display text-xl/tight md:text-3xl tracking-wide text-charcoal md:mb-2">
          <Display>{product.name}</Display>
        </h4>

        <p className="font-nunito font-semibold text-xs/snug text-charcoal/70 line-clamp-2 md:line-clamp-none md:font-bold md:text-sm md:text-charcoal/75 md:mb-3">
          {product.description}
        </p>

        <p className="md:hidden mt-1 font-nunito font-black text-base text-wine">
          {product.price} <span className="text-xs font-bold">LEI</span>
          {product.weight_label && <span className="ml-2 font-mono text-[10px] font-normal text-charcoal/80">{product.weight_label}</span>}
        </p>

        {product.allergens === null && (
          <p className="hidden md:block font-nunito text-xs text-charcoal/80 mb-3">Alergeni: întreabă-ne</p>
        )}
      </div>

      <div className="relative z-10 shrink-0 md:flex md:items-center md:justify-between md:pt-4 md:border-t-2 md:border-charcoal/10 md:mt-auto md:gap-2">
        <div className="hidden md:block">
          <span className="text-[10px] font-mono text-charcoal/80 block">
            {product.weight_label ? `GRAMAJ ${product.weight_label}` : "PREȚ"}
          </span>
          <span className="font-nunito font-black text-2xl text-charcoal">
            {product.price} <span className="text-sm font-bold">LEI</span>
          </span>
        </div>

        <div className="md:hidden">
          {soldOut ? (
            <span className="block font-display text-sm tracking-wide text-wine border-2 border-dashed border-wine rounded-md px-2 py-1">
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
              className="grid place-items-center w-11 h-11 rounded-full bg-wine text-sand border-2 border-charcoal shadow-[2px_2px_0px_0px_var(--color-charcoal)] active:translate-y-px disabled:opacity-50 disabled:pointer-events-none"
            >
              <Plus className="w-5 h-5 stroke-[3]" />
            </button>
          )}
        </div>

        <div className="hidden md:block">
          <ProductActions product={product} customizable={isCustomizable(product)} />
        </div>
      </div>
    </li>
  );
}
