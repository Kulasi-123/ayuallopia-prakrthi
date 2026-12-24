export interface LandingFaqItem {
  question: string;
  answer: string;
}

export const LANDING_FAQS: LandingFaqItem[] = [
  {
    question: "Does AyuAllopia replace a licensed Ayurvedic physician?",
    answer:
      "No. AyuAllopia operates strictly as clinical decision support aligned with SLAMC and LESP governance. Every assessment requires practitioner review and sign off rather than issuing an independent medical diagnosis or prescription.",
  },
  {
    question: "How does the model handle dual dosha constitutions?",
    answer:
      "Over 60% of real clinical cohorts present mixed constitutions. The upgraded five seed bagged MLP engineers 12 in fold Tridosha affinity and co activation features with prior adjusted decoding, achieving 75% recall on rare Pitta Kapha and Vata Kapha cases.",
  },
  {
    question: "Why report both leakage free group CV and standard CV?",
    answer:
      "The 1,200 record clinical dataset contains 100 unique 20 trait base profiles expanded across lifestyle variations. Standard 5 fold CV reaches 99.5% accuracy, while leakage free group 5 fold CV evaluates strictly unseen base profiles at 80.0% accuracy and 0.9593 AUROC.",
  },
  {
    question: "How are physiological trait explanations calculated?",
    answer:
      "The explainability engine computes exact Marginal SHAP local attributions for each consultation, ranking the top 10 anatomical and lifestyle drivers alongside domain contribution shares and calibrated confidence tiers.",
  },
  {
    question: "Can the care plan engine hallucinate medical herbs or dosages?",
    answer:
      "No generative text model writes the recommendations. The retrieval layer uses deterministic TF IDF cosine similarity strictly bounded to curated SLAMC guidelines, Charaka Samhita, Sushruta Samhita, and WHO ICD 11 cross mappings.",
  },
  {
    question: "What patient data is stored in the longitudinal Vikriti tracker?",
    answer:
      "Zero personally identifiable information is stored. Consultations are indexed solely by anonymous patient codes in a local SQLite registry compliant with Sri Lanka PDPA No. 9 of 2022 and UK GDPR.",
  },
  {
    question: "How fast does local neural inference run?",
    answer:
      "All five trained models remain preloaded in memory on the FastAPI engine, producing single consultation inference and five model consensus in under 10ms without external cloud API calls.",
  },
  {
    question: "What does it cost to evaluate AyuAllopia Prakrthi?",
    answer:
      "Access to the clinical research workspace is free with no account signup required. You can launch the five step assessment or inspect the five model benchmark lab directly from this site.",
  },
];
