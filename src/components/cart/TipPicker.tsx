"use client";

import { useState } from "react";
import { useCartStore } from "@/store/cartStore";
import { MAX_TIP } from "@/lib/pricing";
import { formatLei } from "@/lib/format";
import { Display } from "@/components/Display";

const PRESETS = [0, 5, 10, 15];

/** Tip for the team, on the payment step: presets + a custom amount (whole lei, max MAX_TIP). */
export default function TipPicker() {
  const { tipAmount, setTipAmount } = useCartStore();
  const [custom, setCustom] = useState(() => (PRESETS.includes(tipAmount) ? "" : String(tipAmount)));
  const [customOpen, setCustomOpen] = useState(() => !PRESETS.includes(tipAmount));

  const chip = (active: boolean) =>
    `font-nunito text-sm font-extrabold px-3 py-1.5 rounded border-2 border-charcoal transition-all ${
      active ? "bg-wine text-sand shadow-[2px_2px_0px_0px_var(--color-charcoal)]" : "bg-sand text-charcoal hover:bg-charcoal/5"
    }`;

  const onCustomChange = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, 3);
    const value = Math.min(Number(digits || 0), MAX_TIP);
    setCustom(digits === "" ? "" : String(value));
    setTipAmount(value);
  };

  return (
    <fieldset className="bg-white border-2 border-charcoal rounded-lg p-4 shadow-[3px_3px_0px_0px_var(--color-charcoal)]">
      <legend className="sr-only">Bacșiș pentru echipă</legend>
      <p className="font-display text-lg text-charcoal" aria-hidden="true">
        <Display>BACȘIȘ ECHIPĂ</Display>
      </p>
      <p className="font-nunito text-xs font-semibold text-charcoal/70 mb-3">
        Opțional, pentru echipa Burgerash. Mulțumim!
      </p>
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((val) => (
          <button
            key={val}
            type="button"
            aria-pressed={!customOpen && tipAmount === val}
            onClick={() => {
              setCustomOpen(false);
              setCustom("");
              setTipAmount(val);
            }}
            className={chip(!customOpen && tipAmount === val)}
          >
            {val === 0 ? "Fără" : formatLei(val)}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={customOpen}
          onClick={() => {
            setCustomOpen(true);
            setTipAmount(Number(custom || 0));
          }}
          className={chip(customOpen)}
        >
          Altă sumă
        </button>
      </div>
      {customOpen && (
        <div className="mt-3 flex items-center gap-2">
          <label htmlFor="tip-custom" className="font-nunito text-sm font-extrabold">
            Suma (lei):
          </label>
          <input
            id="tip-custom"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            autoFocus
            value={custom}
            onChange={(e) => onCustomChange(e.target.value)}
            placeholder="0"
            className="w-24 border-2 border-charcoal p-2 rounded font-nunito font-bold bg-white"
          />
          <span className="font-nunito text-xs font-semibold text-charcoal/60">max {MAX_TIP} lei</span>
        </div>
      )}
    </fieldset>
  );
}
