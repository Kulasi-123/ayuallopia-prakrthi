import type { Metadata } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://ayuallopia-prakrthi.vercel.app";

export const metadata: Metadata = {
  title: "Clinical Workspace",
  description:
    "Interactive 29-trait Ayurvedic Prakriti & Vikriti assessment wizard, 5-model benchmark lab, Marginal SHAP explanations, and SLAMC-aligned WHO ICD-11 RAG assistant.",
  alternates: {
    canonical: "/app",
  },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/app`,
    siteName: "AyuAllopia Prakrthi AI",
    title: "Clinical Workspace | AyuAllopia Prakrthi AI",
    description:
      "Run calibrated 6-class pure and dual-dosha Prakriti assessments with Marginal SHAP drivers and deterministic WHO ICD-11 care plans.",
  },
};

export default function ClinicalAppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
