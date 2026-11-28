"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Display } from "./Display";

type Platform = "ios" | "android";

// Chrome/Edge on Android (and desktop) fire this when the site can be installed with one tap.
type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

const noopSubscribe = () => () => {};

function detectPlatform(): Platform | "other" {
  const ua = navigator.userAgent;
  // iPadOS reports itself as a Mac: tell them apart by touch support.
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "ios";
  if (/Android/.test(ua)) return "android";
  return "other";
}

function isInstalled(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

const STEPS: Record<Platform, { title: string; steps: string[]; note: string }> = {
  ios: {
    title: "iPhone",
    steps: [
      "Deschide burgerash.ro în Safari.",
      "Apasă butonul Partajează (pătratul cu săgeata în sus). Pe iOS 26 e în meniul ⋯ din colțul de jos.",
      "Derulează și alege „Adaugă pe ecranul principal” (Add to Home Screen).",
      "Apasă „Adaugă”. Gata: Burgerash apare printre aplicații.",
    ],
    note: "Dacă nu vezi opțiunea, deschide pagina în Safari, nu din Instagram sau alt browser din aplicație.",
  },
  android: {
    title: "Android",
    steps: [
      "Deschide burgerash.ro în Chrome.",
      "Apasă meniul ⋮ din colțul de sus, dreapta.",
      "Alege „Instalează aplicația” (sau „Adaugă pe ecranul de pornire”).",
      "Confirmă cu „Instalează”. Gata: Burgerash apare printre aplicații.",
    ],
    note: "Dacă ai deschis linkul din Instagram, apasă ⋮ și alege „Deschide în Chrome” mai întâi.",
  },
};

export default function InstallGuide() {
  const detected = useSyncExternalStore(noopSubscribe, detectPlatform, () => "other" as const);
  const installed = useSyncExternalStore(noopSubscribe, isInstalled, () => false);
  const [picked, setPicked] = useState<Platform | null>(null);
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as InstallPromptEvent);
    };
    const onInstalled = () => setDone(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const platform: Platform = picked ?? (detected === "android" ? "android" : "ios");
  const guide = STEPS[platform];

  if (installed || done) {
    return (
      <p className="font-bold text-wine">
        Ai deja Burgerash pe telefon. Îl găsești pe ecran, printre aplicații.
      </p>
    );
  }

  const install = async () => {
    if (!prompt) return;
    await prompt.prompt();
    const { outcome } = await prompt.userChoice;
    setPrompt(null);
    if (outcome === "accepted") setDone(true);
  };

  return (
    <div className="mt-6">
      {prompt && (
        <div className="mb-8">
          <button
            type="button"
            onClick={install}
            className="w-full sm:w-auto min-h-11 bg-wine text-sand font-display text-2xl px-8 py-4 rounded-lg border-2 border-charcoal shadow-[4px_4px_0px_0px_var(--color-charcoal)] hover:bg-charcoal transition-colors"
          >
            <Display>INSTALEAZĂ ACUM</Display>
          </button>
          <p className="mt-2 text-sm text-charcoal/70">Un singur tap. Sau urmează pașii de mai jos.</p>
        </div>
      )}

      <div role="tablist" aria-label="Alege telefonul" className="flex gap-2">
        {(Object.keys(STEPS) as Platform[]).map((p) => (
          <button
            key={p}
            type="button"
            role="tab"
            aria-selected={p === platform}
            onClick={() => setPicked(p)}
            className={`min-h-11 px-5 rounded-lg border-2 border-charcoal font-display text-xl transition-colors ${
              p === platform ? "bg-wine text-sand" : "bg-sand text-charcoal hover:bg-charcoal hover:text-sand"
            }`}
          >
            <Display>{STEPS[p].title.toUpperCase()}</Display>
          </button>
        ))}
      </div>

      <div role="tabpanel" className="mt-6">
        {detected === platform && (
          <p className="font-mono text-xs text-charcoal/70 mb-3">Pașii pentru telefonul tău:</p>
        )}
        <ol className="space-y-4">
          {guide.steps.map((s, i) => (
            <li key={s} className="flex gap-4 items-start">
              <span className="shrink-0 grid place-items-center size-9 rounded-full bg-wine text-sand font-nunito font-black tabular-nums">
                {i + 1}
              </span>
              <span className="pt-1.5">{s}</span>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-charcoal/70">{guide.note}</p>
      </div>
    </div>
  );
}
