import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { PRIVACY, TERMS } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Terms and Conditions — Netkathir Technologies",
  description: TERMS.description,
  alternates: { canonical: TERMS.href },
};

export default function TermsAndConditions() {
  return <LegalPage doc={TERMS} other={PRIVACY} />;
}
