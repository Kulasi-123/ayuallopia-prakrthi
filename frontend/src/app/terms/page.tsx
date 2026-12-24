import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Scales } from "@phosphor-icons/react/dist/ssr";
import "../landing.css";

export const metadata: Metadata = {
  title: "Terms of clinical use",
  description:
    "Clinical decision support boundary and human in the loop requirements for AyuAllopia Prakrthi.",
};

export default function TermsPage() {
  return (
    <div className="landing-shell min-h-screen w-full bg-[#000000] text-[#FFFFFF]">
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-16 sm:py-24 flex flex-col gap-10">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="landing-focus landing-press inline-flex items-center gap-2 py-2 px-3 rounded-lg bg-[#181818] border border-[#313131] text-[#D4D4D4] hover:text-[#FFFFFF] button-sm"
          >
            <ArrowLeft size={14} weight="bold" aria-hidden="true" />
            <span>Back to home</span>
          </Link>
          <Link
            href="/app"
            className="landing-focus caption-1 text-[#A3A3A3] hover:text-[#FFFFFF]"
          >
            Clinical workspace
          </Link>
        </div>

        <header className="flex flex-col gap-4 max-w-[680px]">
          <div className="inline-flex items-center gap-2 py-1 px-3 rounded-full bg-[#181818] border border-[#313131] w-fit">
            <Scales size={14} weight="fill" className="text-[#D4A359]" aria-hidden="true" />
            <span className="caption-4 text-[#D4D4D4]">SLAMC and LESP clinical boundary</span>
          </div>
          <h1 className="heading-2 text-[#FFFFFF]">Terms of clinical use</h1>
          <p className="body-3 text-[#A3A3A3]">
            AyuAllopia Prakrthi is a clinical decision support research platform created under module 6COSC023W and is governed by human in the loop oversight.
          </p>
        </header>

        <section className="rounded-2xl bg-[#181818] border border-[#313131] p-6 sm:p-8 flex flex-col gap-6">
          <article className="flex flex-col gap-2">
            <h2 className="title-1 text-[#FFFFFF]">Decision support only</h2>
            <p className="body-5 text-[#A3A3A3]">
              Calibrated constitutional probabilities, Marginal SHAP explanations, and retrieved SLAMC or WHO ICD 11 care references assist licensed practitioners. They do not constitute an independent medical diagnosis, treatment directive, or prescription.
            </p>
          </article>

          <article className="flex flex-col gap-2">
            <h2 className="title-1 text-[#FFFFFF]">Practitioner verification duty</h2>
            <p className="body-5 text-[#A3A3A3]">
              Clinicians retain sole responsibility for reviewing confidence tiers, confirming physiological findings during examination, and recording clinical sign off or overrides.
            </p>
          </article>

          <article className="flex flex-col gap-2">
            <h2 className="title-1 text-[#FFFFFF]">Research scope</h2>
            <p className="body-5 text-[#A3A3A3]">
              Benchmarks published on this platform reflect the audited 1,200 record clinical dataset and should be validated locally before integration into external hospital workflows.
            </p>
          </article>
        </section>
      </main>
    </div>
  );
}
