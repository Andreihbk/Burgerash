import { APP_STORES } from "@/lib/site";
import { Display } from "@/components/Display";

/**
 * Native app store buttons on /aplicatie. Until a store URL is set in APP_STORES they show "în curând".
 * Brand colors only (charcoal + sand). When the apps are live, swap in the official store badges.
 */
export default function StoreButtons() {
  const base =
    "inline-flex flex-col items-center justify-center gap-1 min-h-11 font-display text-lg sm:text-2xl leading-none whitespace-nowrap px-3 sm:px-6 py-3.5 rounded-lg border-2 border-charcoal bg-charcoal text-sand shadow-[4px_4px_0px_0px_var(--color-wine)] transition-transform";
  return (
    <section aria-labelledby="store-apps" className="mt-12 pt-8 border-t-2 border-charcoal/15">
      <p id="store-apps" className="font-mono text-xs font-bold tracking-widest text-charcoal/70 mb-3">
        DIN APP STORE ȘI GOOGLE PLAY
      </p>
      <div className="grid grid-cols-2 gap-3">
        {APP_STORES.map(({ name, url }) =>
          url ? (
            <a key={name} href={url} target="_blank" rel="noopener noreferrer" className={`${base} hover:-translate-y-0.5`}>
              <Display>{name.toUpperCase()}</Display>
            </a>
          ) : (
            <span key={name} className={`${base} opacity-60`} aria-disabled="true">
              <Display>{name.toUpperCase()}</Display>
              <span className="font-mono text-[11px] font-bold tracking-wider">ÎN CURÂND</span>
            </span>
          ),
        )}
      </div>
      <p className="mt-3 text-sm text-charcoal/70">
        Până atunci, pașii de mai sus pun Burgerash pe telefon la fel de bine.
      </p>
    </section>
  );
}
