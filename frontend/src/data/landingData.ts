export interface LandingFaqItem {
  question: string;
  answer: string;
}

export const LANDING_FAQS: LandingFaqItem[] = [
  {
    question: "Does this replace a real Ayurvedic doctor?",
    answer:
      "No. AyuAllopia is a helpful guide for understanding body types and daily wellness habits. It does not give a medical diagnosis, and a qualified doctor should always review health decisions.",
  },
  {
    question: "What if I am a mix of two body types?",
    answer:
      "More than 60% of people have a mixed body type. AyuAllopia is built to recognize both pure types and mixed combinations like Vata Pitta, Pitta Kapha, and Vata Kapha.",
  },
  {
    question: "How accurate are the results?",
    answer:
      "We tested the system on 1,200 real records. It reaches 80% accuracy on brand new patient profiles it has never seen before, and 99.5% on standard checks.",
  },
  {
    question: "How do I know why I got my result?",
    answer:
      "Every result shows your top 10 body and lifestyle clues in plain language, so you can see exactly which answers shaped your body type.",
  },
  {
    question: "Are the herb and diet tips made up by a chatbot?",
    answer:
      "No. No chatbot invents your health advice. Every food, routine, herb, and yoga tip comes directly from trusted Ayurvedic books and World Health Organization guides.",
  },
  {
    question: "Is my personal information kept private?",
    answer:
      "Yes. You do not need to enter your name, phone number, or address to take the check. Return visits are tracked only with an anonymous code stored locally.",
  },
  {
    question: "How long does the assessment take?",
    answer:
      "Answering the 29 questions takes about three minutes, and our five local AI models calculate your results right away.",
  },
  {
    question: "Is AyuAllopia free to use?",
    answer:
      "Yes. It is completely free to try as an open research tool, with no account or signup needed.",
  },
];
