import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AyuAllopia Prakrthi — AI Ayurvedic Constitutional Clinical Decision-Support",
  description:
    "Machine learning-driven Ayurvedic Prakriti & Vikriti analysis platform featuring calibrated 6-class dual-dosha modeling, Marginal SHAP XAI, SLAMC-aligned RAG care plans, and WHO ICD-11 cross-mapping.",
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
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased selection:bg-forest/15 selection:text-forest">
        {children}
      </body>
    </html>
  );
}
