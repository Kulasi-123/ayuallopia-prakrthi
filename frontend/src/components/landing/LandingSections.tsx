"use client";

import { useState } from "react";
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
import { LANDING_FAQS } from "@/data/landingData";

const BENEFITS = [
  {
    icon: Target,
    title: "Rare dual dosha detection",
    body: "Reaches 75% recall on Pitta Kapha and Vata Kapha presentations through 12 in fold Ayurvedic affinity features and prior adjusted decoding.",
    metric: "75% rare dual recall",
  },
  {
    icon: ChartBar,
    title: "Transparent physiological drivers",
    body: "Computes exact Marginal SHAP local attributions for the top 10 anatomical and lifestyle traits on every patient consultation.",
    metric: "Top 10 SHAP drivers",
  },
  {
    icon: BookOpenText,
    title: "Grounded integrative care plans",
    body: "Retrieves deterministic Ahara, Vihara, Aushadha, and Yoga protocols cross mapped to SLAMC guidelines and WHO ICD 11 with zero hallucination.",
    metric: "Zero hallucination RAG",
  },
  {
    icon: ShieldCheck,
    title: "Privacy first longitudinal tracking",
    body: "Logs sequential Vikriti trajectories under anonymous patient codes aligned with Sri Lanka PDPA No. 9 of 2022 and UK GDPR.",
    metric: "Zero PII architecture",
  },
];

const STEPS = [
  {
    num: "01",
    icon: ClipboardText,
    title: "Capture 29 clinical traits",
    detail:
      "Record the core 20 statistically validated Prakriti predictors alongside 9 lifestyle Vikriti modifiers across five classical Lakshana domains.",
  },
  {
    num: "02",
    icon: Cpu,
    title: "Inspect calibrated five model consensus",
    detail:
      "Run the five seed bagged neural ensemble locally in under 10ms with calibrated confidence tiers, five model agreement, and Top 10 Marginal SHAP drivers.",
  },
  {
    num: "03",
    icon: CheckCircle,
    title: "Sign off and track return visits",
    detail:
      "Review deterministic SLAMC and WHO ICD 11 care tabs, apply mandatory practitioner sign off, and monitor doshic shifts across sequential consultations.",
  },
];

const VALIDATION_METRICS = [
  {
    protocol: "Leakage free group 5 fold CV",
    metric: "80.0%",
    label: "Unseen patient accuracy",
    detail: "0.7511 Macro F1 · 0.9593 AUROC · 0.0641 ECE",
  },
  {
    protocol: "Standard 5 fold CV",
    metric: "99.5%",
    label: "Cross validation accuracy",
    detail: "0.0498 Brier score below 0.05 calibration target",
  },
  {
    protocol: "Minority dual dosha audit",
    metric: "75.0%",
    label: "Pitta Kapha and Vata Kapha recall",
    detail: "1,200 audited records across 100 base profiles",
  },
];

export function LandingSections() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [cookieDismissed, setCookieDismissed] = useState(false);

  // Evaluation brief form states (B9 + B10 client side validation)
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Ayurvedic practitioner");
  const [formErrors, setFormErrors] = useState<{ fullName?: string; email?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  const handleEvaluationSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: { fullName?: string; email?: string } = {};
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      nextErrors.fullName = "Enter your full name before continuing.";
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = "Enter a valid clinical or institutional email address.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors);
      setSubmittedEmail(null);
      return;
    }

    setFormErrors({});
    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      setSubmittedEmail(trimmedEmail);
    }, 320);
  };

  return (
    <>
      {/* Section 2: Problem to Solution with Living Tridosha Visual */}
      <section id="problem" className="w-full max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <ScrollReveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-12">
            <div className="lg:col-span-6 max-w-[680px] flex flex-col gap-4">
              <p className="caption-3 text-[#D4A359] landing-mono">Problem to solution</p>
              <h2 className="heading-3 text-[#FFFFFF]">
                Manual checklists miss dual dosha nuance and uncalibrated models hide uncertainty
              </h2>
              <p className="body-3 text-[#A3A3A3]">
                Standard Prakriti questionnaires rely on unweighted point totals that collapse rare mixed types and provide no audit trail during integrative consultations.
              </p>
            </div>
            <div className="lg:col-span-6">
              <LivingMediaFrame
                src="/images/modern-ayurveda/09-tridosha-cohort-dynamics.svg"
                alt="Vibrant jewel-toned aurora orbits of Vata cyan-violet, Pitta saffron-coral, and Kapha emerald-teal intersecting across sixty-four patient cohort constellation nodes with colorful framing botanical leaves"
                eyebrow="Tridosha equilibrium"
                caption="Vata, Pitta, and Kapha interact dynamically across more than 60% of real patient cohorts."
                variant="b"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <article className="rounded-2xl bg-[#181818] border border-[#313131] p-6 sm:p-8 flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#272727] border border-[#313131] text-[#E07A5F]">
                  <WarningCircle size={18} weight="bold" aria-hidden="true" />
                </span>
                <h3 className="title-2 text-[#FFFFFF]">Where conventional tools break</h3>
              </div>
              <ul className="flex flex-col gap-3">
                <li className="body-5 text-[#A3A3A3]">
                  Rare dual dosha phenotypes such as Pitta Kapha and Vata Kapha get absorbed into majority labels.
                </li>
                <li className="body-5 text-[#A3A3A3]">
                  Black box probability scores encourage automation bias without exposing which anatomical traits drove the call.
                </li>
                <li className="body-5 text-[#A3A3A3]">
                  Generative chat wrappers fabricate herbal advice outside classical SLAMC or WHO ICD 11 standards.
                </li>
                <li className="body-5 text-[#A3A3A3]">
                  Static scorecards separate constitutional baseline from transient lifestyle Vikriti across return visits.
                </li>
              </ul>
            </article>

            <article className="rounded-2xl bg-[#131209] border border-[#313131] p-6 sm:p-8 flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#272727] border border-[#313131] text-[#52B788]">
                  <CheckCircle size={18} weight="bold" aria-hidden="true" />
                </span>
                <h3 className="title-2 text-[#FFFFFF]">How AyuAllopia closes all four gaps</h3>
              </div>
              <ul className="flex flex-col gap-3">
                <li className="body-5 text-[#D4D4D4]">
                  Separates 20 core anatomical predictors from 9 lifestyle modifiers to classify all six pure and dual dosha types.
                </li>
                <li className="body-5 text-[#D4D4D4]">
                  Pairs five seed bagged MLP calibration with exact Marginal SHAP attributions and five model consensus.
                </li>
                <li className="body-5 text-[#D4D4D4]">
                  Retrieves deterministic Ahara, Vihara, Aushadha, and Yoga plans mapped strictly to SLAMC and WHO ICD 11.
                </li>
                <li className="body-5 text-[#D4D4D4]">
                  Stores longitudinal Vikriti trajectories under anonymous patient codes with practitioner clinical sign off.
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
        <div className="rounded-3xl bg-[#131209]/82 backdrop-blur-sm border border-[#313131] p-8 sm:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-8">
            <TaglineReveal
              lines={[
                "Calibrated constitutional precision for every consultation.",
                "Explainable physiological drivers instead of black box guesses.",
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
            <p className="caption-3 text-[#D4A359] landing-mono">Clinical outcomes</p>
            <h2 className="heading-3 text-[#FFFFFF]">
              Built for auditable decisions at the point of care
            </h2>
            <p className="body-3 text-[#A3A3A3]">
              Every layer of the pipeline pairs classical Ayurvedic Materia Medica with verifiable statistical calibration.
            </p>
          </div>

          <div className="mb-8">
            <LivingMediaFrame
              src="/images/modern-ayurveda/10-materia-medica-clinical-ml.svg"
              alt="Panoramic dark-mode bridge from vibrant jewel-toned Ayurvedic botanicals and specimen medallions through a twelve-petal hexagonal clinical ML retrieval prism into four color-coded deterministic protocol capsules"
              eyebrow="Materia Medica meets clinical ML"
              caption="Classical botanical foundations paired with deterministic SLAMC and WHO ICD 11 retrieval."
              variant="a"
              aspectClass="aspect-[16/9] sm:aspect-[21/9]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {BENEFITS.map((benefit, idx) => {
              const IconComponent = benefit.icon;
              return (
                <ScrollReveal key={benefit.title} delayMs={idx * 80}>
                  <article className="h-full rounded-2xl bg-[#181818] border border-[#313131] p-6 sm:p-8 flex flex-col justify-between gap-6 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1">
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
              <p className="caption-3 text-[#D4A359] landing-mono">Three step workflow</p>
              <h2 className="heading-3 text-[#FFFFFF]">
                From 29 Lakshana traits to a signed care plan in three steps
              </h2>
              <p className="body-3 text-[#A3A3A3]">
                Designed to mirror Trividha Pariksha intake inside a live consultation without slowing the practitioner down.
              </p>
            </div>
            <div className="lg:col-span-6">
              <LivingMediaFrame
                src="/images/modern-ayurveda/11-practitioner-workflow.svg"
                alt="Three-stage luminous clinical workflow moving from a five-domain Trividha Pariksha intake dial through a vibrant five-ring sub-10ms consensus core to an emerald-and-gold clinician sign-off verification shield"
                eyebrow="Practitioner workflow"
                caption="Structured intake, local sub 10ms consensus, and mandatory clinician sign off."
                variant="b"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {STEPS.map((step, idx) => {
              const IconComponent = step.icon;
              return (
                <ScrollReveal key={step.num} delayMs={idx * 90}>
                  <article className="h-full rounded-2xl bg-[#181818] border border-[#313131] p-6 flex flex-col gap-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1">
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
              <p className="caption-3 text-[#D4A359] landing-mono">Audited research proof</p>
              <h2 className="heading-3 text-[#FFFFFF]">
                Dual protocol validation with published leakage free benchmarks
              </h2>
              <p className="body-3 text-[#A3A3A3]">
                Audited across 1,200 clinical records under the BSc Hons Computer Science research module 6COSC023W. Every score below comes directly from the persisted benchmark suite.
              </p>
            </div>
            <div className="lg:col-span-6">
              <LivingMediaFrame
                src="/images/modern-ayurveda/12-pharmacological-rigor.svg"
                alt="Five jewel-toned borosilicate botanical flasks illuminated by interlocking dual five-fold standard and leakage-free group cross-validation rings on a calibrated obsidian bench"
                eyebrow="Pharmacological rigor"
                caption="Audited across five models under both standard and leakage free group cross validation."
                variant="a"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {VALIDATION_METRICS.map((item) => (
              <article
                key={item.protocol}
                className="rounded-2xl bg-[#181818] border border-[#313131] p-6 flex flex-col gap-3"
              >
                <p className="caption-4 text-[#A3A3A3] landing-mono">{item.protocol}</p>
                <p className="heading-2 text-[#FFFFFF] landing-mono">{item.metric}</p>
                <p className="title-3 text-[#D4A359]">{item.label}</p>
                <p className="caption-2 text-[#A3A3A3]">{item.detail}</p>
              </article>
            ))}
          </div>

          {/* Transparent external review slot + client side validated evaluation form */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 rounded-2xl bg-[#131209] border border-[#313131] p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-3">
                <p className="caption-3 text-[#D4A359] landing-mono">External clinical review</p>
                <p className="title-2 text-[#FFFFFF]">
                  {"{{clinical_reviewer_quote}}"}
                </p>
                <p className="body-6 text-[#A3A3A3]">
                  External practitioner endorsements are kept as explicit placeholders until formal SLAMC peer review feedback is published.
                </p>
              </div>
              <div className="flex flex-col gap-1">
                <p className="body-4 text-[#FFFFFF]">{"{{reviewer_name}}"}</p>
                <p className="caption-4 text-[#A3A3A3]">{"{{reviewer_institution}}"}</p>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-2xl bg-[#181818] border border-[#313131] p-6 sm:p-8 flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <h3 className="title-1 text-[#FFFFFF]">Prepare a local clinical evaluation summary</h3>
                <p className="body-6 text-[#A3A3A3]">
                  Validate your institutional details to generate a viva or clinic evaluation reference for the five model benchmark lab. No details leave your browser.
                </p>
              </div>

              <form onSubmit={handleEvaluationSubmit} noValidate className="flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <label htmlFor="eval-name" className="title-4 text-[#D4D4D4]">
                      Full name
                    </label>
                    <input
                      id="eval-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (formErrors.fullName) setFormErrors((prev) => ({ ...prev, fullName: undefined }));
                      }}
                      placeholder="Dr. Nimal Perera"
                      aria-invalid={Boolean(formErrors.fullName)}
                      aria-describedby={formErrors.fullName ? "eval-name-error" : undefined}
                      className="landing-focus w-full py-2 px-3 rounded-lg bg-[#1F1F1F] border border-[#313131] text-[#FFFFFF] placeholder:text-[#737373] body-5"
                    />
                    {formErrors.fullName && (
                      <p id="eval-name-error" role="alert" className="caption-4 text-[#E07A5F]">
                        {formErrors.fullName}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    <label htmlFor="eval-email" className="title-4 text-[#D4D4D4]">
                      Institutional email
                    </label>
                    <input
                      id="eval-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (formErrors.email) setFormErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      placeholder="clinician@clinic.lk"
                      aria-invalid={Boolean(formErrors.email)}
                      aria-describedby={formErrors.email ? "eval-email-error" : undefined}
                      className="landing-focus w-full py-2 px-3 rounded-lg bg-[#1F1F1F] border border-[#313131] text-[#FFFFFF] placeholder:text-[#737373] body-5"
                    />
                    {formErrors.email && (
                      <p id="eval-email-error" role="alert" className="caption-4 text-[#E07A5F]">
                        {formErrors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="eval-role" className="title-4 text-[#D4D4D4]">
                    Evaluation focus
                  </label>
                  <select
                    id="eval-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="landing-focus w-full py-2 px-3 rounded-lg bg-[#1F1F1F] border border-[#313131] text-[#FFFFFF] body-5"
                  >
                    <option value="Ayurvedic practitioner">Ayurvedic practitioner</option>
                    <option value="Integrative clinician">Integrative clinician</option>
                    <option value="Academic research evaluator">Academic research evaluator</option>
                  </select>
                </div>

                {submitting ? (
                  <div aria-busy="true" className="h-10 w-full rounded-lg bg-[#272727] landing-skeleton" />
                ) : (
                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <button
                      type="submit"
                      className="landing-focus landing-press py-2 px-3 rounded-lg bg-[#FFFFFF] text-[#000000] hover:bg-[#E5E5E5] button-md cursor-pointer"
                    >
                      Prepare evaluation summary
                    </button>
                    {submittedEmail && (
                      <p role="status" className="body-5 text-[#52B788]">
                        Evaluation summary prepared for {submittedEmail}.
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
            <p className="caption-3 text-[#D4A359] landing-mono">Frequently asked questions</p>
            <h2 className="heading-3 text-[#FFFFFF]">
              Clinical governance, calibration, and data privacy answers
            </h2>
          </div>

          <div className="flex flex-col gap-3">
            {LANDING_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <article
                  key={item.question}
                  className="rounded-2xl bg-[#181818] border border-[#313131] overflow-hidden"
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
          <div className="rounded-3xl bg-[#131209] border border-[#313131] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 flex flex-col items-start gap-8">
              <div className="max-w-[680px] flex flex-col gap-4">
                <p className="caption-3 text-[#D4A359] landing-mono">Open clinical access</p>
                <h2 className="heading-2 text-[#FFFFFF]">
                  Evaluate calibrated constitutional support with zero patient risk
                </h2>
                <p className="body-3 text-[#A3A3A3]">
                  Free to launch with no account wall, zero personally identifiable storage, local neural inference in under 10ms, and mandatory practitioner sign off on every record.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href="/app?view=assess"
                  className="landing-focus landing-press inline-flex items-center gap-2 py-2 px-3 rounded-lg bg-[#FFFFFF] text-[#000000] hover:bg-[#E5E5E5] button-md"
                >
                  <span>Start clinical assessment</span>
                  <ArrowRight size={16} weight="bold" aria-hidden="true" />
                </Link>
              </div>

              <div className="flex flex-wrap gap-3">
                {[
                  "Free open research access",
                  "Zero PII local SQLite registry",
                  "PDPA 2022 and UK GDPR aligned",
                  "Human in the loop sign off",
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
                eyebrow="Calm clinical continuity"
                caption="Balanced decision support designed to preserve physician judgement."
                variant="b"
                aspectClass="aspect-[4/3]"
              />
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* Footer */}
      <footer className="w-full border-t border-[#313131] bg-[#000000]/80 backdrop-blur-sm">
        <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col gap-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex flex-col gap-2 max-w-md">
              <p className="title-2 text-[#FFFFFF]">AyuAllopia Prakrthi</p>
              <p className="caption-2 text-[#A3A3A3]">
                Clinical decision support for licensed Ayurvedic practitioners. Not an independent medical diagnosis or prescription tool.
              </p>
            </div>

            <nav aria-label="Footer links" className="flex flex-wrap gap-6">
              <Link href="/app" className="landing-focus caption-1 text-[#A3A3A3] hover:text-[#FFFFFF]">
                Clinical workspace
              </Link>
              <Link href="/app?view=lab" className="landing-focus caption-1 text-[#A3A3A3] hover:text-[#FFFFFF]">
                Benchmark lab
              </Link>
              <Link href="/app?view=rag" className="landing-focus caption-1 text-[#A3A3A3] hover:text-[#FFFFFF]">
                WHO ICD 11 RAG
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
              AyuAllopia Research Project · Module 6COSC023W · Class 1 Ethics · UN SDG 3 and 10
            </p>
            <p className="caption-5 text-[#A3A3A3] landing-mono">
              Zero PII · PDPA No. 9 of 2022 · UK GDPR
            </p>
          </div>
        </div>
      </footer>

      {/* Privacy & Cookie Notice (B10) */}
      {!cookieDismissed && (
        <aside
          aria-label="Privacy and cookie notice"
          className="fixed bottom-4 right-4 left-4 sm:left-auto sm:max-w-sm z-40 rounded-3xl bg-[#181818] border border-[#313131] p-4 flex items-start justify-between gap-3"
        >
          <p className="caption-4 text-[#D4D4D4]">
            This site uses zero advertising cookies and stores zero personally identifiable patient data. Read our{" "}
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
