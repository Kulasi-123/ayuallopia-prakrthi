import type { Metadata, Viewport } from "next";
import "./globals.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://ayuallopia-prakrthi.vercel.app";

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "AyuAllopia Prakrthi — AI Ayurvedic Constitutional & Vikriti Analysis",
    template: "%s | AyuAllopia Prakrthi AI",
  },
  description:
    "Clinical decision-support platform for Ayurvedic Prakriti (baseline constitution) and Vikriti (transient imbalance) analysis across 6 pure & dual-dosha classes (Vata, Pitta, Kapha, Vata-Pitta, Vata-Kapha, Pitta-Kapha), powered by a calibrated Dual-Dosha MLP ensemble, Marginal SHAP Explainable AI, and SLAMC-aligned WHO ICD-11 RAG care plans.",
  keywords: [
    "Ayurvedic Prakriti analysis",
    "Prakrthi assessment AI",
    "Vikriti tracker",
    "Dosha test Vata Pitta Kapha",
    "Dual-dosha classification",
    "Explainable AI Ayurveda",
    "SHAP clinical decision support",
    "WHO ICD-11 Ayurveda mapping",
    "SLAMC integrative medicine",
    "AyuAllopia",
  ],
  authors: [{ name: "Kulasi Lisaka Bandara Gannile" }],
  creator: "AyuAllopia Research Project (6COSC023W)",
  publisher: "AyuAllopia",
  alternates: {
    canonical: "/",
  },
  verification: {
    google: "D2mnr4Sl3PdD_GWvYB0vOmkZoX4VAO-eed7_hs4vBHE",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "AyuAllopia Prakrthi AI",
    title: "AyuAllopia Prakrthi — AI Ayurvedic Constitutional Clinical Decision-Support",
    description:
      "Standardized 29-trait Ayurvedic Prakriti & Vikriti analysis across all 6 pure & dual-dosha classes with calibrated ML probabilities, SHAP physiological drivers, and WHO ICD-11 care plans.",
  },
  twitter: {
    card: "summary_large_image",
    title: "AyuAllopia Prakrthi — AI Ayurvedic Prakriti & Vikriti Analysis",
    description:
      "Calibrated 6-class dual-dosha ML engine, Marginal SHAP XAI, SLAMC & WHO ICD-11 RAG care plans, and Zero-PII Longitudinal Vikriti Tracking.",
  },
  category: "Healthcare & Medical Informatics",
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "AyuAllopia Prakrthi AI",
  url: SITE_URL,
  applicationCategory: "HealthApplication",
  operatingSystem: "Any",
  description:
    "Machine learning-driven clinical decision-support platform for Ayurvedic Prakriti and Vikriti constitutional assessment across 6 pure and dual-dosha types, featuring calibrated ensemble probabilities, Marginal SHAP XAI, and SLAMC-aligned WHO ICD-11 RAG recommendations.",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  creator: {
    "@type": "Person",
    name: "Kulasi Lisaka Bandara Gannile",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Geist+Mono:wght@400;500;600;700&family=Geist:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
      </head>
      <body className="antialiased bg-[#000000] text-[#FFFFFF] selection:bg-[#D4A359]/30 selection:text-[#FFFFFF]">
        {children}
      </body>
    </html>
  );
}
