import type { Metadata } from "next";
import LegalPage from "@/components/legal/LegalPage";
import InstallGuide from "@/components/InstallGuide";
import StoreButtons from "@/components/StoreButtons";
import { APP_INSTALL_PATH } from "@/lib/site";

export const metadata: Metadata = {
  title: "Pune Burgerash pe telefon",
  description: "Adaugă Burgerash pe ecranul telefonului, ca o aplicație: pașii pentru iPhone și Android. Fără App Store.",
  alternates: { canonical: APP_INSTALL_PATH },
};

export default function AplicatiePage() {
  return (
    <LegalPage title="Pune Burgerash pe telefon" showUpdated={false}>
      <p>
        Burgerash se poate pune pe ecranul telefonului, ca o aplicație: o iconiță cu burgerul nostru, care deschide
        meniul direct, pe tot ecranul. Nu trebuie App Store sau Google Play și nu ocupă loc. Durează 10 secunde.
      </p>
      <InstallGuide />
      <StoreButtons />
    </LegalPage>
  );
}
