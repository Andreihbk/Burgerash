import { Plus } from "lucide-react";
import { scheduleLines } from "@/lib/hours";
import { DELIVERY_FEE_STANDARD, FREE_DELIVERY_THRESHOLD } from "@/lib/pricing";
import { DELIVERY_RADIUS_KM, SITE_ADDRESS } from "@/lib/site";
import { Display } from "@/components/Display";
import { isOrderingEnabled } from "@/lib/ordering";

const hours = scheduleLines()
  .map((l) => `${l.label}, ${l.hours}`)
  .join("; ");

const live = isOrderingEnabled();
const zone = `în raza de ${DELIVERY_RADIUS_KM} km de ${SITE_ADDRESS.street}`;

// Only facts the site already guarantees (hours, zone, fees, card payment). Keep answers to one or two lines.
// Before launch (online ordering off) the delivery / pickup / payment answers say "în curând".
const FAQ: { q: string; a: string }[] = [
  { q: "Când sunteți deschiși?", a: `${hours}.` },
  { q: "Carnea e congelată?", a: "Nu. E proaspătă, în fiecare zi. De-asta uneori se termină înainte de 22." },
  {
    q: "Unde livrați?",
    a: live
      ? `${zone.charAt(0).toUpperCase()}${zone.slice(1)}. Livrarea costă ${DELIVERY_FEE_STANDARD} lei și e gratuită peste ${FREE_DELIVERY_THRESHOLD} lei.`
      : `Livrarea pornește în curând, ${zone}. Până atunci, te așteptăm la geam.`,
  },
  {
    q: "Pot să vin să o iau eu?",
    a: live
      ? "Sigur. Alegi Pick Up, alegi ora, iar comanda te așteaptă la geam."
      : "Sigur, vino la geam: burgerul se face pe loc. Comanda online cu ridicare vine în curând.",
  },
  { q: "Cum plătesc?", a: live ? "Online, cu cardul, când trimiți comanda." : "Plata online cu cardul vine odată cu comenzile online." },
  {
    q: "Vă găsesc și pe Bolt Food?",
    a: live
      ? "Da. Direct de aici însă comanda ajunge la noi fără intermediari."
      : "Da, ne găsești pe Bolt Food, cu livrare la tine. Sau vino la geam.",
  },
];

/** Mini FAQ: native <details>, no JS. */
export default function FaqSection() {
  return (
    <section id="intrebari" aria-labelledby="faq-titlu" className="mt-20 scroll-mt-24">
      <p className="font-mono text-xs font-bold tracking-widest text-wine">03 · PE SCURT</p>
      <h2 id="faq-titlu" data-reveal className="font-display text-4xl sm:text-5xl leading-none text-charcoal mb-6">
        <Display>ÎNTREBĂRI.</Display>
      </h2>
      <div className="divide-y-2 divide-charcoal border-y-2 border-charcoal">
        {FAQ.map(({ q, a }) => (
          <details key={q} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-nunito font-extrabold text-lg text-charcoal [&::-webkit-details-marker]:hidden">
              {q}
              <Plus className="h-5 w-5 shrink-0 text-wine transition-transform group-open:rotate-45" aria-hidden />
            </summary>
            <p className="pb-4 -mt-1 font-nunito font-semibold text-base text-charcoal/80 max-w-2xl">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
