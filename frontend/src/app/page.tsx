import Link from "next/link";
import { ArrowRight, CheckCircle } from "@phosphor-icons/react/dist/ssr";
import { LandingNav } from "@/components/landing/LandingNav";
import { HeroClinicalPreview } from "@/components/landing/HeroClinicalPreview";
import { HeroIntroVideo } from "@/components/landing/HeroIntroVideo";
import { BotanicalKineticStrip } from "@/components/landing/LivingMedia";
import { CommonBackgroundSlideshow } from "@/components/landing/CommonBackgroundSlideshow";
import { LandingSections } from "@/components/landing/LandingSections";
import { LANDING_FAQS } from "@/data/landingData";
import "./landing.css";

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: LANDING_FAQS.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
};

export default function HomePage() {
  return (
    <div className="landing-shell relative min-h-screen w-full bg-[#000000] text-[#FFFFFF] overflow-x-clip">
      {/* Common full page 5 scene Ayurvedic therapy background slideshow (3s interval) */}
      <CommonBackgroundSlideshow />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_JSON_LD) }}
      />

      {/* Skip to content link for keyboard users (B10) */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 py-2 px-3 rounded-lg bg-[#FFFFFF] text-[#000000] button-sm"
      >
        Skip to content
      </a>

      <LandingNav />

      <main id="main-content" className="relative z-10 w-full">
        {/* Section 1: Above the Fold Hero (A2 & B5) */}
        <section
          id="hero"
          className="w-full max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16 sm:pt-24 sm:pb-20"
        >
          <div className="pt-8 sm:pt-12 flex flex-col items-start gap-12">
            <div className="flex flex-col items-start gap-6 w-full">
              <div className="inline-flex items-center gap-2 py-1 px-3 rounded-full bg-[#181818] border border-[#313131]">
                <CheckCircle size={14} weight="fill" className="text-[#52B788]" aria-hidden="true" />
                <span className="caption-4 text-[#D4D4D4]">
                  BSc Hons Computer Science · Module 6COSC023W · Calibrated Ayurvedic AI
                </span>
              </div>

              <div className="flex flex-col gap-3 max-w-[680px]">
                <h1 className="landing-hero-title inline-flex items-center gap-3 sm:gap-4">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                    className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 shrink-0"
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="9"
                      stroke="#D4A359"
                      strokeWidth="1.6"
                      strokeDasharray="2 2"
                    />
                    <polygon
                      points="12,5 18,16 6,16"
                      stroke="#FFFFFF"
                      strokeWidth="1.6"
                      fill="none"
                    />
                    <circle cx="12" cy="12.5" r="2" fill="#D4A359" />
                  </svg>
                  <span className="hero-heading-gradient">AyuAllopia</span>
                </h1>
                <p className="heading-5 text-[#D4D4D4]">
                  Calibrated Prakriti analysis
                  <br />
                  for clinical Ayurveda
                </p>
              </div>

              <p className="body-3 text-[#A3A3A3] max-w-[680px]">
                Classify all six pure and dual dosha constitutions across 29 Lakshana traits with exact Marginal SHAP physiological drivers and deterministic WHO ICD 11 care plans.
              </p>

              {/* Single Primary CTA above the fold (A4 & B2: 8px vertical, 12px horizontal) */}
              <div className="flex flex-col items-start gap-4 pt-2">
                <Link
                  href="/app?view=assess"
                  className="landing-focus landing-press inline-flex items-center gap-2 py-2 px-3 rounded-lg bg-[#FFFFFF] text-[#000000] hover:bg-[#E5E5E5] button-md"
                >
                  <span>Start clinical assessment</span>
                  <ArrowRight size={16} weight="bold" aria-hidden="true" />
                </Link>

                {/* Single proof signal directly beside CTA (A2 & A4) */}
                <p className="caption-4 text-[#A3A3A3] landing-mono">
                  80.0% unseen accuracy · 0.9593 AUROC · 0.0498 Brier score · 1,200 audited records
                </p>
              </div>
            </div>

            {/* Large landscape introductory video positioned above the fold while keeping the right side backdrop clear */}
            <div className="w-full max-w-[880px]">
              <HeroIntroVideo />
            </div>

            {/* Compact calibrating diagnostic preview placed cleanly beneath the introductory video */}
            <div className="w-full max-w-md pt-2">
              <HeroClinicalPreview />
            </div>
          </div>
        </section>

        {/* Continuous moving Ayurvedic visual monograph filmstrip */}
        <BotanicalKineticStrip />

        <LandingSections />
      </main>
    </div>
  );
}
