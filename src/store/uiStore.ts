import { create } from "zustand";
import type { Product } from "@/types/database";
import { isOrderingEnabled } from "@/lib/ordering";

interface UiState {
  /** Product open in the customize modal (null = closed). */
  customizing: Product | null;
  /** Last product added to the cart (drives the toast). */
  lastAdded: { name: string } | null;
  /** Bumps on every add: restarts the toast and the cart badge animation. */
  addedSeq: number;
  /** "Comenzile online vin în curând" modal (opens instead of adding while online ordering is off). */
  orderingSoonOpen: boolean;
  openCustomize: (product: Product) => void;
  closeCustomize: () => void;
  notifyAdded: (name: string) => void;
  clearAdded: () => void;
  openOrderingSoon: () => void;
  closeOrderingSoon: () => void;
}

export const useUiStore = create<UiState>()((set) => ({
  customizing: null,
  lastAdded: null,
  addedSeq: 0,
  orderingSoonOpen: false,
  openCustomize: (product) => set({ customizing: product }),
  closeCustomize: () => set({ customizing: null }),
  // Every add button calls this right after addItem: while online ordering is off, show the modal instead.
  notifyAdded: (name) =>
    set((s) => (isOrderingEnabled() ? { lastAdded: { name }, addedSeq: s.addedSeq + 1 } : { orderingSoonOpen: true })),
  clearAdded: () => set({ lastAdded: null }),
  openOrderingSoon: () => set({ orderingSoonOpen: true }),
  closeOrderingSoon: () => set({ orderingSoonOpen: false }),
}));
