import Image from "next/image";
import classicCutout from "../../../public/images/cutout/classic.webp";
import { INITIAL_PRODUCTS } from "@/lib/catalog";
import { Display } from "@/components/Display";
import { sectionDomId } from "./ids";

// "Ce e în burger": the CLASIC cut out from the Dec 2026 shoot, with labels pointing at what is in it.
// The labels are the ingredients from the CLASIC's menu description (catalog.ts), nothing added.
// Positions are % of the photo box, tuned to public/images/cutout/classic.webp: re-check them if the photo changes.
const LABELS: { text: string; top: string; side: "left" | "right" }[] = [
  { text: "Ceapă, salată, pikels", top: "53%", side: "left" },
  { text: "Cheddar", top: "58%", side: "right" },
  { text: "Sos burgerash", top: "67%", side: "right" },
  { text: "Vită", top: "74%", side: "left" },
];

const classic = INITIAL_PRODUCTS.find((p) => p.id === "prod-classic");

export default function InsideBurger() {
  if (!classic) return null;
  return (
    <section
      aria-labelledby="inside-title"
      className="mt-20 grid grid-cols-1 md:grid-cols-[2fr_3fr] items-center gap-8 md:gap-10"
    >
      <div>
        <p className="font-mono text-xs font-bold tracking-widest text-wine">DE APROAPE</p>
        <h2 id="inside-title" data-reveal className="font-display text-4xl sm:text-5xl text-charcoal leading-none">
          <Display>{`CE E ÎN ${classic.name}`}</Display>
        </h2>
        <p className="mt-4 font-nunito font-semibold text-lg text-charcoal/80 max-w-sm">
          {classic.description}. {classic.weight_label}, făcut pe loc, la geam.
        </p>
        <a
          href={`#${sectionDomId(classic.category_id)}`}
          className="mt-6 inline-flex items-center font-display text-2xl tracking-wide px-6 py-3 rounded-lg bg-wine text-sand border-2 border-charcoal shadow-[3px_3px_0px_0px_var(--color-charcoal)] hover:bg-charcoal transition-colors"
        >
          <Display>{`VEZI ${classic.name}`}</Display>
          <span className="ml-3 font-nunito font-black text-xl">{classic.price} <span className="text-sm font-bold">LEI</span></span>
        </a>
      </div>

      <div className="relative rounded-2xl border-2 border-charcoal bg-wine shadow-[6px_6px_0px_0px_var(--color-charcoal)] px-[18%] py-10 md:py-14">
        <div className="relative">
          <Image
            src={classicCutout}
            alt={`${classic.name}: ${classic.description}`}
            sizes="(min-width: 1152px) 420px, (min-width: 768px) 38vw, 64vw"
            className="w-full h-auto drop-shadow-[8px_10px_0px_rgba(51,36,32,0.4)]"
          />
          {LABELS.map((l) => (
            <span
              key={l.text}
              aria-hidden
              style={{ top: l.top }}
              className={`absolute -translate-y-1/2 hidden sm:flex items-center ${
                l.side === "left" ? "right-[78%] flex-row" : "left-[78%] flex-row-reverse"
              }`}
            >
              <span className="whitespace-nowrap rounded-md border-2 border-charcoal bg-sand px-2 py-1 font-nunito text-sm font-extrabold leading-none text-charcoal shadow-[2px_2px_0px_0px_var(--color-charcoal)]">
                {l.text}
              </span>
              <span className="h-0.5 w-10 bg-sand" />
              <span className="h-2.5 w-2.5 shrink-0 rounded-full border-2 border-sand bg-wine" />
            </span>
          ))}
        </div>
        {/* Phones: no room beside the burger, so the same labels sit under it. */}
        <ul className="sm:hidden mt-6 -mx-[12%] flex flex-wrap justify-center gap-2">
          {LABELS.map((l) => (
            <li key={l.text} className="rounded-md border-2 border-charcoal bg-sand px-2 py-1 font-nunito text-xs font-extrabold text-charcoal">
              {l.text}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
