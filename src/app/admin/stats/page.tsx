import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Display } from "@/components/Display";
import { getVisitStats, isStatsOwner, type VisitRow } from "@/lib/site-stats";
import SpeedTest from "./SpeedTest";

// /admin/stats: website stats for the owner only. No link to it anywhere on the site (on purpose).
// proxy.ts requires a staff login for /admin/*; on top of that only STATS_ALLOWED_EMAILS get in,
// everyone else sees a 404. Visits load fresh on every open; the speed test runs on a button.
export const metadata: Metadata = { title: "Statistici | Burgerash", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
export const maxDuration = 60; // PageSpeed tests take ~20-40 s

const DAYS = 30;
const fmt = (n: number) => n.toLocaleString("ro-RO");
const DEVICE: Record<string, string> = { mobile: "Telefon", desktop: "Calculator", tablet: "Tabletă" };

function Table({ title, rows, label = (s) => s }: { title: string; rows: VisitRow[]; label?: (s: string) => string }) {
  return (
    <div className="border-2 border-charcoal p-4">
      <h3 className="font-mono text-xs font-bold text-wine uppercase mb-2">{title}</h3>
      {rows.length === 0 ? (
        <p className="font-nunito text-sm text-charcoal/80">Încă nu sunt date.</p>
      ) : (
        <ul className="space-y-1 font-nunito text-sm">
          {rows.map((r) => (
            <li key={r.label} className="flex justify-between gap-2">
              <span className="truncate">{label(r.label)}</span>
              <span className="font-bold tabular-nums">{fmt(r.pageviews)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default async function StatsPage() {
  if (!(await isStatsOwner())) notFound();
  const visits = await getVisitStats(DAYS);

  const total = visits.ok ? visits.days.reduce((s, d) => s + d.pageviews, 0) : 0;
  const last7 = visits.ok ? visits.days.slice(-7).reduce((s, d) => s + d.pageviews, 0) : 0;
  const today = visits.ok ? (visits.days.at(-1)?.pageviews ?? 0) : 0;
  const max = visits.ok ? Math.max(1, ...visits.days.map((d) => d.pageviews)) : 1;

  return (
    <div className="min-h-screen bg-sand text-charcoal">
      <header className="border-b-4 border-charcoal bg-charcoal text-sand p-6 flex justify-between items-center gap-4">
        <Link href="/admin" className="font-display text-3xl uppercase hover:opacity-80">
          <span aria-hidden>&larr;</span> <Display>Statistici site</Display>
        </Link>
        <span className="font-mono text-xs px-2 py-1 bg-wine text-sand font-bold">DOAR PENTRU TINE</span>
      </header>

      <main className="max-w-4xl mx-auto p-6 space-y-8">
        <section aria-label="Vizite" className="border-4 border-charcoal p-6 space-y-4">
          <h2 className="font-display text-3xl uppercase">
            <Display>{`Vizite (ultimele ${DAYS} de zile)`}</Display>
          </h2>

          {!visits.ok ? (
            <p role="alert" className="font-nunito font-bold text-sm text-wine">
              {visits.reason === "config"
                ? "Lipsesc cheile Vercel (VERCEL_ANALYTICS_TOKEN / VERCEL_ANALYTICS_PROJECT_ID)."
                : `Nu am putut încărca vizitele (${visits.detail ?? "eroare"}). Verifică dacă Analytics e pornit în Vercel.`}
            </p>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-4">
                {[
                  ["Azi", today],
                  ["7 zile", last7],
                  [`${DAYS} zile`, total],
                ].map(([label, n]) => (
                  <div key={label} className="border-2 border-charcoal p-3">
                    <span className="font-mono text-xs font-bold text-wine uppercase">{label}</span>
                    <p className="font-nunito font-extrabold text-3xl tabular-nums">{fmt(Number(n))}</p>
                  </div>
                ))}
              </div>
              <p className="font-nunito text-xs text-charcoal/80">Pagini văzute de clienți (fără paginile personalului).</p>

              {visits.days.length > 0 && (
                <div aria-label="Vizite pe zi" className="flex items-end gap-1 h-32 border-b-2 border-charcoal">
                  {visits.days.map((d) => (
                    <div
                      key={d.day}
                      title={`${d.day}: ${d.pageviews}`}
                      className="flex-1 bg-wine"
                      style={{ height: `${(d.pageviews / max) * 100}%` }}
                    />
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Table title="Pagini" rows={visits.pages} />
                <Table title="De unde vin" rows={visits.referrers} />
                <Table title="Dispozitiv" rows={visits.devices} label={(s) => DEVICE[s] ?? s} />
                <Table title="Țări" rows={visits.countries} />
              </div>
            </>
          )}
        </section>

        <SpeedTest />

        <section aria-label="Alte statistici" className="font-nunito text-sm space-y-1">
          <p>
            Căutări Google:{" "}
            <a className="underline font-bold text-wine" href="https://search.google.com/search-console" target="_blank" rel="noreferrer">
              Search Console
            </a>
          </p>
          <p>
            Viteza reală pe telefoanele clienților:{" "}
            <a className="underline font-bold text-wine" href="https://vercel.com/dashboard" target="_blank" rel="noreferrer">
              Vercel → Speed Insights
            </a>
          </p>
        </section>
      </main>
    </div>
  );
}
