import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { PRIVACY, TERMS } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Privacy Policy — Netkathir Technologies",
  description: PRIVACY.description,
  alternates: { canonical: PRIVACY.href },
};

export default function PrivacyPolicy() {
  return <LegalPage doc={PRIVACY} other={TERMS} />;
}
