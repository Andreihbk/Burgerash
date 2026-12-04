"use client";

import { useState } from "react";
import { Display } from "@/components/Display";
import type { SpeedResult } from "@/lib/site-stats";
import { speedTestAction } from "./actions";

const SCORE_LABELS: [keyof NonNullable<SpeedResult["scores"]>, string][] = [
  ["performance", "Viteză"],
  ["accessibility", "Accesibilitate"],
  ["seo", "SEO"],
  ["bestPractices", "Bune practici"],
];

export default function SpeedTest() {
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<SpeedResult[] | null>(null);
  const [testedAt, setTestedAt] = useState<string | null>(null);

  async function run() {
    setBusy(true);
    try {
      const r = await speedTestAction();
      setResults(r);
      setTestedAt(new Date().toLocaleTimeString("ro-RO", { hour: "2-digit", minute: "2-digit" }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label="Viteza site-ului" className="border-4 border-charcoal p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-3xl uppercase">
          <Display>Viteza site-ului</Display>
        </h2>
        <button
          type="button"
          onClick={run}
          disabled={busy}
          className="min-h-12 px-5 bg-wine text-sand font-display text-xl uppercase border-2 border-charcoal disabled:opacity-60"
        >
          <Display>{busy ? "Se testează… (~30 s)" : "Testează viteza"}</Display>
        </button>
      </div>
      <p className="font-nunito text-sm text-charcoal/80">
        Test Google PageSpeed pe pagina principală, telefon și calculator. Peste 90 = foarte bine.
        {testedAt && <> Ultimul test: {testedAt}.</>}
      </p>

      {results && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {results.map((r) => (
            <div key={r.strategy} className="border-2 border-charcoal p-4">
              <span className="font-mono text-xs font-bold text-wine uppercase">
                {r.strategy === "mobile" ? "Telefon" : "Calculator"}
              </span>
              {r.ok && r.scores ? (
                <>
                  <dl className="grid grid-cols-2 gap-2 mt-2">
                    {SCORE_LABELS.map(([k, label]) => (
                      <div key={k}>
                        <dt className="font-nunito text-xs text-charcoal/80">{label}</dt>
                        <dd className="font-nunito font-extrabold text-3xl tabular-nums">{r.scores![k]}</dd>
                      </div>
                    ))}
                  </dl>
                  <ul className="mt-3 space-y-1 font-nunito text-sm">
                    {r.metrics?.map((m) => (
                      <li key={m.label} className="flex justify-between gap-2">
                        <span>{m.label}</span>
                        <span className="font-bold tabular-nums">{m.value}</span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p role="alert" className="font-nunito font-bold text-sm text-wine mt-2">
                  {r.error ?? "Testul a eșuat."}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
      {results === null && testedAt && (
        <p role="alert" className="font-nunito font-bold text-sm text-wine">Nu ai acces la test.</p>
      )}
    </section>
  );
}
