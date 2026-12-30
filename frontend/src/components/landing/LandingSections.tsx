"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpenText,
  CaretDown,
  ChartBar,
  CheckCircle,
  ClipboardText,
  Cpu,
  ShieldCheck,
  Target,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import { ScrollReveal, TaglineReveal } from "./MotionPrimitives";
import { LivingMediaFrame, TridoshaOrbitVisual } from "./LivingMedia";
import { AyurvedicMotionBackdrop } from "./AyurvedicMotionBackdrop";
import { LANDING_FAQS } from "@/data/landingData";

const BENEFITS = [
  {
    icon: Target,
    title: "Spots mixed body types",
    body: "Most people are a mix of two types. Our tool finds even rare combinations like Pitta Kapha and Vata Kapha.",
    metric: "75% rare mix accuracy",
  },
  {
    icon: ChartBar,
    title: "Explains every answer",
    body: "See the top 10 body and habit clues that shaped your result, written in plain language.",
    metric: "Top 10 key reasons",
  },
  {
    icon: BookOpenText,
    title: "Safe, trusted wellness tips",
    body: "Food, daily routine, herb, and yoga plans come straight from approved Ayurvedic and WHO guides, never made up by a chatbot.",
    metric: "No made up advice",
  },
  {
    icon: ShieldCheck,
    title: "Private by design",
    body: "Track health changes over time using an anonymous code. Your name and personal details are never stored.",
    metric: "No personal data saved",
  },
];

const STEPS = [
  {
    num: "01",
    icon: ClipboardText,
    title: "Answer 29 quick questions",
    detail:
      "Share 20 natural traits like body build and skin, plus 9 daily habits like sleep, stress, and appetite.",
  },
  {
    num: "02",
    icon: Cpu,
    title: "Get clear instant results",
    detail:
      "Five AI models check your answers in a split second, show how confident they are, and list your top 10 body clues.",
  },
  {
    num: "03",
    icon: CheckCircle,
    title: "Review your plan and track progress",
    detail:
      "Read tailored food, routine, and yoga tips, review with a doctor if needed, and track how your balance changes over time.",
  },
];

const VALIDATION_METRICS = [
  {
    protocol: "New unseen patients",
    metric: "80.0%",
    label: "Accuracy on brand new people",
    detail: "Tested on profiles the AI never saw during training",
  },
  {
    protocol: "Standard test check",
    metric: "99.5%",
    label: "Overall consistency score",
    detail: "Reliable confidence scores across all five AI checks",
  },
  {
    protocol: "Rare mixed body types",
    metric: "75.0%",
    label: "Mixed type detection",
    detail: "Audited across 1,200 records for Pitta Kapha and Vata Kapha",
  },
];

export function LandingSections() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [cookieDismissed, setCookieDismissed] = useState(false);

  // Feedback & contact email form states (B9 + B10 client side validation)
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Everyday visitor");
  const [message, setMessage] = useState("");
  const [formErrors, setFormErrors] = useState<{
    fullName?: string;
    email?: string;
    message?: string;
  }>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleFeedbackSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: { fullName?: string; email?: string; message?: string } = {};
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) {
      nextErrors.fullName = "Please enter your full name.";
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (trimmedMessage.length < 5) {
      nextErrors.message = "Please write a short message before sending.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors);
      setSubmittedEmail(null);
      setSubmitError(null);
      return;
    }

    setFormErrors({});
    setSubmittedEmail(null);
    setSubmitError(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: trimmedName,
          email: trimmedEmail,
          role,
          message: trimmedMessage,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        recipient?: string;
      };

      if (!response.ok || !data.ok) {
        setSubmitError(
          data.error || "Message failed to send. Please check your details and try again."
        );
        return;
      }

      setSubmittedEmail(data.recipient || trimmedEmail);
      setMessage("");
    } catch {
      setSubmitError("Network error while sending your message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Editorial Motion Graphics Stage starting from "Why we built this" through the footer */}
      <div
        ref={stageRef}
        id="editorial-motion-stage"
        className="relative w-full bg-[#000000] border-t border-[#313131]/70"
      >
        {/* Viewport-locked Ayurvedic Motion Graphics Template */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-x-clip"
        >
          <div className="sticky top-0 h-[100dvh] w-full overflow-hidden">
            <AyurvedicMotionBackdrop stageRef={stageRef} />
          </div>
        </div>

        <div className="relative z-10">
      {/* Section 2: Problem to Solution with Living Tridosha Visual */}
      <section id="problem" className="w-full max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <ScrollReveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-12">
            <div className="lg:col-span-6 max-w-[680px] flex flex-col gap-4">
              <p className="caption-3 text-[#D4A359] landing-mono">Why we built this</p>
              <h2 className="heading-3 text-[#FFFFFF]">
                Simple quizzes miss mixed body types and hide how results are made
              </h2>
              <p className="body-3 text-[#A3A3A3]">
                Most online body type tests just add up points. They often miss people who have a mix of two types and rarely explain their answers.
              </p>
            </div>
            <div className="lg:col-span-6">
              <LivingMediaFrame
                src="/images/modern-ayurveda/09-tridosha-cohort-dynamics.svg"
                alt="Vibrant jewel-toned aurora orbits of Vata cyan-violet, Pitta saffron-coral, and Kapha emerald-teal intersecting across sixty-four patient cohort constellation nodes with colorful framing botanical leaves"
                eyebrow="Three body energies"
                caption="More than 60% of people have a natural mix of Vata, Pitta, and Kapha."
                variant="b"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <article className="rounded-2xl bg-[#181818]/75 backdrop-blur-sm border border-[#313131] p-6 sm:p-8 flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#272727] border border-[#313131] text-[#E07A5F]">
                  <WarningCircle size={18} weight="bold" aria-hidden="true" />
                </span>
                <h3 className="title-2 text-[#FFFFFF]">Problems with normal tests</h3>
              </div>
              <ul className="flex flex-col gap-3">
                <li className="body-5 text-[#A3A3A3]">
                  People with mixed body types often get placed into the wrong group.
                </li>
                <li className="body-5 text-[#A3A3A3]">
                  Many AI tools give a final score without showing which traits caused it.
                </li>
                <li className="body-5 text-[#A3A3A3]">
                  AI chatbots can make up unsafe herb or diet tips.
                </li>
                <li className="body-5 text-[#A3A3A3]">
                  One time quizzes do not track how daily habits change your balance over time.
                </li>
              </ul>
            </article>

            <article className="rounded-2xl bg-[#131209]/75 backdrop-blur-sm border border-[#313131] p-6 sm:p-8 flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#272727] border border-[#313131] text-[#52B788]">
                  <CheckCircle size={18} weight="bold" aria-hidden="true" />
                </span>
                <h3 className="title-2 text-[#FFFFFF]">How AyuAllopia helps</h3>
              </div>
              <ul className="flex flex-col gap-3">
                <li className="body-5 text-[#D4D4D4]">
                  Separates natural body traits from daily habits to spot all six pure and mixed types.
                </li>
                <li className="body-5 text-[#D4D4D4]">
                  Uses five AI models together and clearly shows the top reasons behind every result.
                </li>
                <li className="body-5 text-[#D4D4D4]">
                  Shares safe food, lifestyle, herb, and yoga tips pulled only from trusted Ayurvedic guides.
                </li>
                <li className="body-5 text-[#D4D4D4]">
                  Tracks changes across visits using an anonymous code with a doctor review step.
                </li>
              </ul>
            </article>
          </div>
        </ScrollReveal>
      </section>

      {/* Section 3: Mandatory Tagline Reveal (B11) paired with Kinetic Tridosha Geometry */}
      <section
        aria-label="Core clinical promise"
        className="w-full max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16"
      >
        <div className="rounded-3xl bg-[#131209]/72 backdrop-blur-sm border border-[#313131] p-8 sm:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-8">
            <TaglineReveal
              lines={[
                "Clear body type insights for every visit.",
                "Real reasons you can see, never blind guesses.",
              ]}
            />
          </div>
          <div className="lg:col-span-4">
            <TridoshaOrbitVisual />
          </div>
        </div>
      </section>

      {/* Section 4: Benefits with Overhead Materia Medica Living Visual */}
      <section id="benefits" className="w-full max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <ScrollReveal>
          <div className="max-w-[680px] flex flex-col gap-4 mb-10">
            <p className="caption-3 text-[#D4A359] landing-mono">What you get</p>
            <h2 className="heading-3 text-[#FFFFFF]">
              Clear, safe, and easy to trust
            </h2>
            <p className="body-3 text-[#A3A3A3]">
              Traditional Ayurvedic wisdom paired with honest, easy to read AI.
            </p>
          </div>

          <div className="mb-8">
            <LivingMediaFrame
              src="/images/modern-ayurveda/10-materia-medica-clinical-ml.svg"
              alt="Panoramic dark-mode bridge from vibrant jewel-toned Ayurvedic botanicals and specimen medallions through a twelve-petal hexagonal clinical ML retrieval prism into four color-coded deterministic protocol capsules"
              eyebrow="Tradition meets AI"
              caption="Classic Ayurvedic care guides matched with trusted health standards."
              variant="a"
              aspectClass="aspect-[16/9] sm:aspect-[21/9]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {BENEFITS.map((benefit, idx) => {
              const IconComponent = benefit.icon;
              return (
                <ScrollReveal key={benefit.title} delayMs={idx * 80}>
                  <article className="h-full rounded-2xl bg-[#181818]/75 backdrop-blur-sm border border-[#313131] p-6 sm:p-8 flex flex-col justify-between gap-6 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1">
                    <div className="flex flex-col gap-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#272727] border border-[#313131] text-[#D4A359]">
                          <IconComponent size={20} weight="regular" aria-hidden="true" />
                        </span>
                        <span className="py-1 px-2 rounded-md bg-[#1F1F1F] border border-[#313131] caption-3 text-[#D4D4D4] landing-mono">
                          {benefit.metric}
                        </span>
                      </div>
                      <h3 className="title-1 text-[#FFFFFF]">{benefit.title}</h3>
                      <p className="body-5 text-[#A3A3A3]">{benefit.body}</p>
                    </div>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        </ScrollReveal>
      </section>

      {/* Section 5: How it works (3 steps + Living Clinical Desk Visual) */}
      <section id="how-it-works" className="w-full max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <ScrollReveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-12">
            <div className="lg:col-span-6 max-w-[680px] flex flex-col gap-4">
              <p className="caption-3 text-[#D4A359] landing-mono">How it works</p>
              <h2 className="heading-3 text-[#FFFFFF]">
                Three simple steps from questions to your care plan
              </h2>
              <p className="body-3 text-[#A3A3A3]">
                Fast enough for a real clinic visit and easy enough for anyone to follow.
              </p>
            </div>
            <div className="lg:col-span-6">
              <LivingMediaFrame
                src="/images/modern-ayurveda/11-practitioner-workflow.svg"
                alt="Three-stage luminous clinical workflow moving from a five-domain Trividha Pariksha intake dial through a vibrant five-ring sub-10ms consensus core to an emerald-and-gold clinician sign-off verification shield"
                eyebrow="Simple 3 step flow"
                caption="Answer quick questions, get instant results, and review your care plan."
                variant="b"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {STEPS.map((step, idx) => {
              const IconComponent = step.icon;
              return (
                <ScrollReveal key={step.num} delayMs={idx * 90}>
                  <article className="h-full rounded-2xl bg-[#181818]/75 backdrop-blur-sm border border-[#313131] p-6 flex flex-col gap-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1">
                    <div className="flex items-center justify-between">
                      <span className="caption-3 text-[#D4A359] landing-mono">Step {step.num}</span>
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#272727] border border-[#313131] text-[#FFFFFF]">
                        <IconComponent size={16} weight="regular" aria-hidden="true" />
                      </span>
                    </div>
                    <h3 className="title-2 text-[#FFFFFF]">{step.title}</h3>
                    <p className="body-6 text-[#A3A3A3]">{step.detail}</p>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        </ScrollReveal>
      </section>

      {/* Section 6: Validation Proof & Practitioner Evaluation Form with Lab Visual */}
      <section id="validation" className="w-full max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <ScrollReveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-12">
            <div className="lg:col-span-6 max-w-[680px] flex flex-col gap-4">
              <p className="caption-3 text-[#D4A359] landing-mono">Tested accuracy</p>
              <h2 className="heading-3 text-[#FFFFFF]">
                Honest results tested on real records
              </h2>
              <p className="body-3 text-[#A3A3A3]">
                Built as a university computer science research project and carefully tested on 1,200 patient records so you know how well it really works.
              </p>
            </div>
            <div className="lg:col-span-6">
              <LivingMediaFrame
                src="/images/modern-ayurveda/12-pharmacological-rigor.svg"
                alt="Five jewel-toned borosilicate botanical flasks illuminated by interlocking dual five-fold standard and leakage-free group cross-validation rings on a calibrated obsidian bench"
                eyebrow="Carefully tested"
                caption="Checked across five AI models on both familiar and brand new patient profiles."
                variant="a"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {VALIDATION_METRICS.map((item) => (
              <article
                key={item.protocol}
                className="rounded-2xl bg-[#181818]/75 backdrop-blur-sm border border-[#313131] p-6 flex flex-col gap-3"
              >
                <p className="caption-4 text-[#A3A3A3] landing-mono">{item.protocol}</p>
                <p className="heading-2 text-[#FFFFFF] landing-mono">{item.metric}</p>
                <p className="title-3 text-[#D4A359]">{item.label}</p>
                <p className="caption-2 text-[#A3A3A3]">{item.detail}</p>
              </article>
            ))}
          </div>

          {/* Community & clinical feedback card + real feedback contact form */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 rounded-2xl bg-[#131209]/75 backdrop-blur-sm border border-[#313131] p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-4">
                <p className="caption-3 text-[#D4A359] landing-mono">Open feedback</p>
                <h3 className="title-1 text-[#FFFFFF]">
                  Help us improve AyuAllopia
                </h3>
                <p className="body-6 text-[#A3A3A3]">
                  We built AyuAllopia as an open Ayurvedic wellness and research project. Share your experience, report an issue, or suggest ways to make it clearer for everyone.
                </p>
                <ul className="flex flex-col gap-2 pt-2">
                  {[
                    "Messages go straight to the project team",
                    "Welcome from everyday users, doctors, and researchers",
                    "A copy is also sent to your inbox",
                  ].map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <CheckCircle
                        size={16}
                        weight="fill"
                        className="text-[#52B788] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span className="caption-2 text-[#D4D4D4]">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col gap-1 pt-4 border-t border-[#313131]">
                <p className="body-4 text-[#FFFFFF]">AyuAllopia Research Project</p>
                <p className="caption-4 text-[#A3A3A3]">
                  BSc Hons Computer Science · Clinical review ongoing
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-2xl bg-[#181818]/75 backdrop-blur-sm border border-[#313131] p-6 sm:p-8 flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <h3 className="title-1 text-[#FFFFFF]">Share feedback or ask a question</h3>
                <p className="body-6 text-[#A3A3A3]">
                  Send a note directly to our team. We will also email a copy to your address for your records.
                </p>
              </div>

              <form onSubmit={handleFeedbackSubmit} noValidate className="flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <label htmlFor="feedback-name" className="title-4 text-[#D4D4D4]">
                      Full name
                    </label>
                    <input
                      id="feedback-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (formErrors.fullName) setFormErrors((prev) => ({ ...prev, fullName: undefined }));
                      }}
                      placeholder="Your name"
                      aria-invalid={Boolean(formErrors.fullName)}
                      aria-describedby={formErrors.fullName ? "feedback-name-error" : undefined}
                      className="landing-focus w-full py-2 px-3 rounded-lg bg-[#1F1F1F] border border-[#313131] text-[#FFFFFF] placeholder:text-[#737373] body-5"
                    />
                    {formErrors.fullName && (
                      <p id="feedback-name-error" role="alert" className="caption-4 text-[#E07A5F]">
                        {formErrors.fullName}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    <label htmlFor="feedback-email" className="title-4 text-[#D4D4D4]">
                      Email address
                    </label>
                    <input
                      id="feedback-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (formErrors.email) setFormErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      placeholder="name@example.com"
                      aria-invalid={Boolean(formErrors.email)}
                      aria-describedby={formErrors.email ? "feedback-email-error" : undefined}
                      className="landing-focus w-full py-2 px-3 rounded-lg bg-[#1F1F1F] border border-[#313131] text-[#FFFFFF] placeholder:text-[#737373] body-5"
                    />
                    {formErrors.email && (
                      <p id="feedback-email-error" role="alert" className="caption-4 text-[#E07A5F]">
                        {formErrors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="feedback-role" className="title-4 text-[#D4D4D4]">
                    Your role
                  </label>
                  <select
                    id="feedback-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="landing-focus w-full py-2 px-3 rounded-lg bg-[#1F1F1F] border border-[#313131] text-[#FFFFFF] body-5"
                  >
                    <option value="Everyday visitor">Everyday visitor</option>
                    <option value="Ayurvedic doctor">Ayurvedic doctor</option>
                    <option value="Student or researcher">Student or researcher</option>
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="feedback-message" className="title-4 text-[#D4D4D4]">
                    Your feedback or question
                  </label>
                  <textarea
                    id="feedback-message"
                    rows={3}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (formErrors.message) setFormErrors((prev) => ({ ...prev, message: undefined }));
                    }}
                    placeholder="Tell us what worked well, what felt unclear, or ask a question..."
                    aria-invalid={Boolean(formErrors.message)}
                    aria-describedby={formErrors.message ? "feedback-message-error" : undefined}
                    className="landing-focus w-full py-2 px-3 rounded-lg bg-[#1F1F1F] border border-[#313131] text-[#FFFFFF] placeholder:text-[#737373] body-5 resize-y"
                  />
                  {formErrors.message && (
                    <p id="feedback-message-error" role="alert" className="caption-4 text-[#E07A5F]">
                      {formErrors.message}
                    </p>
                  )}
                </div>

                {submitting ? (
                  <div aria-busy="true" className="h-10 w-full rounded-lg bg-[#272727] landing-skeleton" />
                ) : (
                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <button
                      type="submit"
                      className="landing-focus landing-press py-2 px-3 rounded-lg bg-[#FFFFFF] text-[#000000] hover:bg-[#E5E5E5] button-md cursor-pointer"
                    >
                      Send feedback
                    </button>
                    {submittedEmail && (
                      <p role="status" className="body-5 text-[#52B788]">
                        Feedback sent. A copy was emailed to {submittedEmail}.
                      </p>
                    )}
                    {submitError && (
                      <p role="alert" className="body-5 text-[#E07A5F]">
                        {submitError}
                      </p>
                    )}
                  </div>
                )}
              </form>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* Section 7: FAQ (8 questions for AEO) */}
      <section id="faq" className="w-full max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <ScrollReveal>
          <div className="max-w-[680px] flex flex-col gap-4 mb-12">
            <p className="caption-3 text-[#D4A359] landing-mono">Common questions</p>
            <h2 className="heading-3 text-[#FFFFFF]">
              Simple answers about how it works
            </h2>
          </div>

          <div className="flex flex-col gap-3">
            {LANDING_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <article
                  key={item.question}
                  className="rounded-2xl bg-[#181818]/75 backdrop-blur-sm border border-[#313131] overflow-hidden"
                >
                  <h3>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="landing-focus landing-press w-full flex items-center justify-between gap-4 p-6 text-left cursor-pointer hover:bg-[#1F1F1F]"
                    >
                      <span className="title-2 text-[#FFFFFF]">{item.question}</span>
                      <CaretDown
                        size={18}
                        weight="bold"
                        aria-hidden="true"
                        className="shrink-0 text-[#A3A3A3] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                        style={{ transform: isOpen ? "rotate(180deg)" : "rotate(0deg)" }}
                      />
                    </button>
                  </h3>
                  {isOpen && (
                    <div className="px-6 pb-6">
                      <p className="body-5 text-[#A3A3A3] max-w-[680px]">{item.answer}</p>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </ScrollReveal>
      </section>

      {/* Section 8: Risk Reversal & Final CTA with Living Sanctuary Visual */}
      <section className="w-full max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <ScrollReveal>
          <div className="rounded-3xl bg-[#131209]/75 backdrop-blur-sm border border-[#313131] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 flex flex-col items-start gap-8">
              <div className="max-w-[680px] flex flex-col gap-4">
                <p className="caption-3 text-[#D4A359] landing-mono">Try it free</p>
                <h2 className="heading-2 text-[#FFFFFF]">
                  Discover your body type in minutes
                </h2>
                <p className="body-3 text-[#A3A3A3]">
                  Free to use with no signup, no personal data saved, instant results, and clear wellness tips from trusted Ayurvedic guides.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href="/app?view=assess"
                  className="landing-focus landing-press inline-flex items-center gap-2 py-2 px-3 rounded-lg bg-[#FFFFFF] text-[#000000] hover:bg-[#E5E5E5] button-md"
                >
                  <span>Start free assessment</span>
                  <ArrowRight size={16} weight="bold" aria-hidden="true" />
                </Link>
              </div>

              <div className="flex flex-wrap gap-3">
                {[
                  "Free to use",
                  "No signup needed",
                  "No personal data saved",
                  "Clear, trusted tips",
                ].map((badge) => (
                  <span
                    key={badge}
                    className="inline-flex items-center gap-2 py-1 px-3 rounded-lg bg-[#181818] border border-[#313131] caption-4 text-[#D4D4D4]"
                  >
                    <CheckCircle size={14} weight="fill" className="text-[#52B788]" aria-hidden="true" />
                    <span>{badge}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <LivingMediaFrame
                src="/images/modern-ayurveda/13-calm-clinical-continuity.svg"
                alt="Iridescent multicolored sacred lotus floating on glowing concentric turquoise and gold water ripples beneath a perfectly balanced brass-and-glass clinical astrolabe"
                eyebrow="Calm, balanced care"
                caption="Helpful guidance built to support both everyday people and doctors."
                variant="b"
                aspectClass="aspect-[4/3]"
              />
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* Footer */}
      <footer className="w-full border-t border-[#313131] bg-[#000000]/75 backdrop-blur-sm">
        <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col gap-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex flex-col gap-2 max-w-md">
              <p className="title-2 text-[#FFFFFF]">AyuAllopia Prakrthi</p>
              <p className="caption-2 text-[#A3A3A3]">
                A simple Ayurvedic body type and wellness guide. Built to support doctors and everyday users, not to replace medical care.
              </p>
            </div>

            <nav aria-label="Footer links" className="flex flex-wrap gap-6">
              <Link href="/app" className="landing-focus caption-1 text-[#A3A3A3] hover:text-[#FFFFFF]">
                Open app
              </Link>
              <Link href="/app?view=lab" className="landing-focus caption-1 text-[#A3A3A3] hover:text-[#FFFFFF]">
                Accuracy lab
              </Link>
              <Link href="/app?view=rag" className="landing-focus caption-1 text-[#A3A3A3] hover:text-[#FFFFFF]">
                Care guide search
              </Link>
              <Link href="/privacy" className="landing-focus caption-1 text-[#A3A3A3] hover:text-[#FFFFFF]">
                Privacy policy
              </Link>
              <Link href="/terms" className="landing-focus caption-1 text-[#A3A3A3] hover:text-[#FFFFFF]">
                Terms of use
              </Link>
            </nav>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-[#313131]">
            <p className="caption-5 text-[#A3A3A3]">
              AyuAllopia Research Project · BSc Hons Computer Science (6COSC023W)
            </p>
            <p className="caption-5 text-[#A3A3A3] landing-mono">
              Private · No personal data saved
            </p>
          </div>
        </div>
      </footer>
        </div>
      </div>

      {/* Privacy & Cookie Notice (B10) */}
      {!cookieDismissed && (
        <aside
          aria-label="Privacy and cookie notice"
          className="fixed bottom-4 right-4 left-4 sm:left-auto sm:max-w-sm z-40 rounded-3xl bg-[#181818] border border-[#313131] p-4 flex items-start justify-between gap-3"
        >
          <p className="caption-4 text-[#D4D4D4]">
            This site uses no ad cookies and saves no personal health data. Read our{" "}
            <Link href="/privacy" className="landing-focus underline text-[#FFFFFF]">
              privacy policy
            </Link>
            .
          </p>
          <button
            type="button"
            onClick={() => setCookieDismissed(true)}
            aria-label="Dismiss privacy notice"
            className="landing-focus landing-press inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#272727] text-[#D4D4D4] hover:text-[#FFFFFF] shrink-0 cursor-pointer"
          >
            <X size={14} weight="bold" aria-hidden="true" />
          </button>
        </aside>
      )}
    </>
  );
}
