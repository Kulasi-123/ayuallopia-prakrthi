import Link from "next/link";
import { ArrowLeft, Compass } from "@phosphor-icons/react/dist/ssr";
import "./landing.css";

export default function NotFound() {
  return (
    <div className="landing-shell min-h-screen w-full bg-[#000000] text-[#FFFFFF] flex items-center justify-center px-4 py-16">
      <main className="w-full max-w-lg rounded-3xl bg-[#181818] border border-[#313131] p-8 flex flex-col items-start gap-6">
        <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#272727] border border-[#313131] text-[#D4A359]">
          <Compass size={20} weight="regular" aria-hidden="true" />
        </span>

        <div className="flex flex-col gap-2">
          <p className="caption-3 text-[#D4A359] landing-mono">Error 404</p>
          <h1 className="heading-3 text-[#FFFFFF]">Page not found</h1>
          <p className="body-5 text-[#A3A3A3]">
            The clinical page you requested could not be located. Return to the AyuAllopia overview or launch a new constitutional assessment.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/"
            className="landing-focus landing-press inline-flex items-center gap-2 py-2 px-3 rounded-lg bg-[#FFFFFF] text-[#000000] hover:bg-[#E5E5E5] button-md"
          >
            <ArrowLeft size={16} weight="bold" aria-hidden="true" />
            <span>Back to home</span>
          </Link>
          <Link
            href="/app"
            className="landing-focus landing-press inline-flex items-center gap-2 py-2 px-3 rounded-lg bg-[#1F1F1F] border border-[#313131] text-[#FFFFFF] hover:bg-[#272727] button-md"
          >
            <span>Open clinical workspace</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
