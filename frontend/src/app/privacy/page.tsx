import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "@phosphor-icons/react/dist/ssr";
import "../landing.css";

export const metadata: Metadata = {
  title: "Privacy policy",
  description:
    "Zero PII data handling policy for AyuAllopia Prakrthi aligned with Sri Lanka PDPA No. 9 of 2022 and UK GDPR.",
};

export default function PrivacyPage() {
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
            <ShieldCheck size={14} weight="fill" className="text-[#52B788]" aria-hidden="true" />
            <span className="caption-4 text-[#D4D4D4]">Zero PII governance</span>
          </div>
          <h1 className="heading-2 text-[#FFFFFF]">Privacy policy</h1>
          <p className="body-3 text-[#A3A3A3]">
            AyuAllopia Prakrthi is engineered to keep patient identity separate from constitutional analysis under Sri Lanka PDPA No. 9 of 2022 and UK GDPR principles.
          </p>
        </header>

        <section className="rounded-2xl bg-[#181818] border border-[#313131] p-6 sm:p-8 flex flex-col gap-6">
          <article className="flex flex-col gap-2">
            <h2 className="title-1 text-[#FFFFFF]">No personally identifiable records</h2>
            <p className="body-5 text-[#A3A3A3]">
              The longitudinal Vikriti tracker indexes consultations solely through anonymous practitioner assigned codes. Names, national IDs, addresses, and contact numbers are never requested or stored in the SQLite database.
            </p>
          </article>

          <article className="flex flex-col gap-2">
            <h2 className="title-1 text-[#FFFFFF]">Local inference and zero tracking cookies</h2>
            <p className="body-5 text-[#A3A3A3]">
              All five calibrated models execute locally on the backend service. This landing page uses zero third party advertising trackers or behavioral analytics cookies.
            </p>
          </article>

          <article className="flex flex-col gap-2">
            <h2 className="title-1 text-[#FFFFFF]">Browser evaluation summary form</h2>
            <p className="body-5 text-[#A3A3A3]">
              Validation on the landing page evaluation summary form runs strictly in your local browser session and does not transmit personal contact details to external servers.
            </p>
          </article>
        </section>
      </main>
    </div>
  );
}
