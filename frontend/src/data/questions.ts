export interface QuestionOption {
  value: string;
  label: string;
  desc: string;
  elementHint: "Vata" | "Pitta" | "Kapha" | "Lifestyle";
}

export interface ClinicalQuestion {
  id: string;
  q: string;
  sanskrit: string;
  help?: string;
  tier: "Core 20" | "Lifestyle 9";
  options: QuestionOption[];
}

export interface WizardStep {
  id: number;
  title: string;
  sanskrit: string;
  accentHex: string;
  badgeClass: string;
  description: string;
  questions: ClinicalQuestion[];
}

export const WIZARD_STEPS: WizardStep[] = [
  {
    id: 1,
    title: "Physical Constitution",
    sanskrit: "Shareera Lakshana",
    accentHex: "#4A689A",
    badgeClass: "bg-[#4A689A]/10 text-[#344C75] border-[#4A689A]/25",
    description:
      "Assess baseline anatomical build — record lifelong natural traits rather than temporary weight changes.",
    questions: [
      {
        id: "Body Size",
        q: "What is the patient's natural body frame?",
        sanskrit: "Shareera Pramana",
        help: "Evaluate natural skeletal breadth independent of recent diet or training.",
        tier: "Core 20",
        options: [
          { value: "Slim", label: "Slim & Lean", desc: "Narrow frame, naturally slender build", elementHint: "Vata" },
          { value: "Medium", label: "Medium & Proportionate", desc: "Balanced, athletic or moderate frame", elementHint: "Pitta" },
          { value: "Large", label: "Large & Broad", desc: "Substantial, solid or broad frame", elementHint: "Kapha" },
        ],
      },
      {
        id: "Body Weight",
        q: "How does body weight respond naturally?",
        sanskrit: "Shareera Bhara",
        help: "Highest-signal clinical predictor (Chi² = 889.2, p < 1e-183).",
        tier: "Core 20",
        options: [
          { value: "Low - difficulties in gaining weight", label: "Hard to Gain Weight", desc: "Naturally low weight; resists gaining mass", elementHint: "Vata" },
          { value: "Moderate - no difficulties in gaining or losing weight", label: "Moderate & Responsive", desc: "Gains or loses weight predictably", elementHint: "Pitta" },
          { value: "Heavy - difficulties in losing weight", label: "Hard to Lose Weight", desc: "Gains easily; slow to shed weight", elementHint: "Kapha" },
        ],
      },
      {
        id: "Height",
        q: "What is the patient's relative stature?",
        sanskrit: "Shareera Aayama",
        tier: "Core 20",
        options: [
          { value: "Short", label: "Short", desc: "Below typical population stature", elementHint: "Kapha" },
          { value: "Average", label: "Average", desc: "Moderate, typical stature", elementHint: "Pitta" },
          { value: "Tall", label: "Tall", desc: "Noticeably tall or elongated stature", elementHint: "Vata" },
        ],
      },
      {
        id: "Bone Structure",
        q: "Describe the natural bone density and joints",
        sanskrit: "Asthi Sara",
        tier: "Core 20",
        options: [
          { value: "Light, Small bones, prominent joints", label: "Light & Prominent Joints", desc: "Slender wrists, visible knuckles & collarbones", elementHint: "Vata" },
          { value: "Medium bone structure", label: "Medium Bone Density", desc: "Proportionate joints and medium frame", elementHint: "Pitta" },
          { value: "Large, broad shoulders , heavy bone structure", label: "Broad & Heavy Bones", desc: "Wide shoulders, dense sturdy skeletal build", elementHint: "Kapha" },
        ],
      },
      {
        id: "Complexion",
        q: "What is the natural baseline skin complexion?",
        sanskrit: "Varna",
        tier: "Core 20",
        options: [
          { value: "White, pale, tans easily", label: "Fair — Tans Easily", desc: "Pale or luminous tone that tans smoothly", elementHint: "Kapha" },
          { value: "Fair-skin sunburns easily", label: "Fair — Sunburns Easily", desc: "Rosy or light skin sensitive to sun", elementHint: "Pitta" },
          { value: "Dark-Complexion, tans easily", label: "Dusky / Deep — Tans Easily", desc: "Olive to deep tone that tans readily", elementHint: "Vata" },
        ],
      },
    ],
  },
  {
    id: 2,
    title: "Skin & Hair",
    sanskrit: "Twak–Kesha Lakshana",
    accentHex: "#1E7A5F",
    badgeClass: "bg-[#1E7A5F]/10 text-[#145542] border-[#1E7A5F]/25",
    description:
      "Evaluate natural integumentary texture, temperature, and hair qualities without cosmetics.",
    questions: [
      {
        id: "General feel of skin",
        q: "How does the skin feel on palpation (Sparshana)?",
        sanskrit: "Twak Sparsha",
        tier: "Core 20",
        options: [
          { value: "Dry and thin, cool to touch, rough", label: "Dry, Thin & Cool", desc: "Rough or cool surface; prone to chapping", elementHint: "Vata" },
          { value: "Smooth and warm, oily T-zone", label: "Warm & Smooth", desc: "Radiates warmth; mild T-zone oiliness", elementHint: "Pitta" },
          { value: "Thick and moist/greasy, cold", label: "Thick, Moist & Cool", desc: "Plush, hydrated, cool and soft to touch", elementHint: "Kapha" },
        ],
      },
      {
        id: "Texture of Skin",
        q: "What primary skin tendency is observed?",
        sanskrit: "Twak Guna",
        tier: "Core 20",
        options: [
          { value: "Dry, pigments and aging", label: "Dry with Fine Lines", desc: "Prone to dryness, pigmentation or early lines", elementHint: "Vata" },
          { value: "Freckles, many moles, redness and rashes", label: "Reactive / Rosy", desc: "Freckles, moles, flushing or heat rashes", elementHint: "Pitta" },
          { value: "Oily", label: "Naturally Oily / Unctuous", desc: "Smooth, well-lubricated, lustrous surface", elementHint: "Kapha" },
        ],
      },
      {
        id: "Hair Color",
        q: "What is the natural untreated hair colour?",
        sanskrit: "Kesha Varna",
        tier: "Core 20",
        options: [
          { value: "Black/Brown,dull", label: "Dark Black / Dull Brown", desc: "Deep dark tones; matte or slightly dry finish", elementHint: "Vata" },
          { value: "Red, light brown, yellow", label: "Copper / Light Brown", desc: "Reddish, golden or lighter warm undertones", elementHint: "Pitta" },
          { value: "Brown", label: "Rich Lustrous Brown", desc: "Even medium-to-rich brown with natural sheen", elementHint: "Kapha" },
        ],
      },
      {
        id: "Appearance of Hair",
        q: "How does the hair naturally behave?",
        sanskrit: "Kesha Prakriti",
        tier: "Core 20",
        options: [
          { value: "Dry, black, knotted, brittle", label: "Dry, Coarse or Brittle", desc: "Prone to frizz, tangling and split ends", elementHint: "Vata" },
          { value: "Straight, oily", label: "Fine, Straight & Oily", desc: "Silky, straight strands; scalp oils quickly", elementHint: "Pitta" },
          { value: "Thick, curly", label: "Thick, Wavy or Curly", desc: "Dense volume, lustrous waves or curls", elementHint: "Kapha" },
        ],
      },
    ],
  },
  {
    id: 3,
    title: "Facial & Oral Morphology",
    sanskrit: "Mukha Lakshana",
    accentHex: "#7E57C2",
    badgeClass: "bg-[#7E57C2]/10 text-[#553691] border-[#7E57C2]/25",
    description:
      "Inspect resting craniofacial geometry, ocular kinetics, dentition, and nail morphology (Darshana Pariksha).",
    questions: [
      {
        id: "Shape of face",
        q: "What is the natural facial contour?",
        sanskrit: "Mukha Aakriti",
        tier: "Core 20",
        options: [
          { value: "Long, angular, thin", label: "Long & Angular", desc: "Narrow jawline, sculpted cheekbones", elementHint: "Vata" },
          { value: "Heart-shaped, pointed chin", label: "Heart / Tapered", desc: "Defined forehead tapering to pointed chin", elementHint: "Pitta" },
          { value: "Large, round, full", label: "Round & Full", desc: "Soft contours, generous fullness", elementHint: "Kapha" },
        ],
      },
      {
        id: "Eyes",
        q: "Describe ocular size, gaze, and light sensitivity",
        sanskrit: "Netra Lakshana",
        tier: "Core 20",
        options: [
          { value: "Small, active, darting, dark eyes", label: "Small & Darting", desc: "Quick-moving, expressive, darker sclera/iris", elementHint: "Vata" },
          { value: "Medium-sized, penetrating, light-sensitive eyes", label: "Medium & Penetrating", desc: "Sharp focused gaze; sensitive to bright glare", elementHint: "Pitta" },
          { value: "Big, round, beautiful, glowing eyes", label: "Large & Calmly Radiant", desc: "Wide, serene, naturally lustrous white sclera", elementHint: "Kapha" },
        ],
      },
      {
        id: "Eyelashes",
        q: "How are the natural eyelashes?",
        sanskrit: "Pakshma",
        tier: "Core 20",
        options: [
          { value: "Scanty eyelashes", label: "Scanty / Sparse", desc: "Fine, short or sparse lashes", elementHint: "Vata" },
          { value: "Moderate eyelashes", label: "Moderate", desc: "Medium length and even density", elementHint: "Pitta" },
          { value: "Thick/Fused eyelashes", label: "Thick & Full", desc: "Naturally dense, thick, prominent lashes", elementHint: "Kapha" },
        ],
      },
      {
        id: "Blinking of Eyes",
        q: "What is the resting blink cadence?",
        sanskrit: "Nimesha–Unmesha",
        tier: "Core 20",
        options: [
          { value: "Excessive Blinking", label: "Frequent / Rapid", desc: "Noticeably brisk or frequent blinking", elementHint: "Vata" },
          { value: "Moderate Blinking", label: "Moderate", desc: "Balanced, typical blink rhythm", elementHint: "Pitta" },
          { value: "More or less stable", label: "Steady / Infrequent", desc: "Calm, steady, relaxed blink rhythm", elementHint: "Kapha" },
        ],
      },
      {
        id: "Cheeks",
        q: "Describe the natural cheek fullness",
        sanskrit: "Ganda",
        tier: "Core 20",
        options: [
          { value: "Wrinkled, Sunken", label: "Hollow / Sunken", desc: "Lean cheek pads with visible contour", elementHint: "Vata" },
          { value: "Smooth, Flat", label: "Smooth & Flat", desc: "Even, smooth, medium fullness", elementHint: "Pitta" },
          { value: "Rounded, Plump", label: "Rounded & Plump", desc: "Full, cushioned, youthful cheeks", elementHint: "Kapha" },
        ],
      },
      {
        id: "Nose",
        q: "What best characterizes the nasal bridge and tip?",
        sanskrit: "Nasa",
        tier: "Core 20",
        options: [
          { value: "Crooked, Narrow", label: "Narrow / Asymmetric", desc: "Slender bridge, slight asymmetry or angular tip", elementHint: "Vata" },
          { value: "Pointed, Average", label: "Pointed & Defined", desc: "Straight medium bridge with neat pointed tip", elementHint: "Pitta" },
          { value: "Rounded, Large open nostrils", label: "Rounded & Broad", desc: "Full rounded tip with open nostrils", elementHint: "Kapha" },
        ],
      },
      {
        id: "Teeth and gums",
        q: "Assess natural dentition and gingival appearance",
        sanskrit: "Danta–Dantamula",
        help: "2nd strongest clinical feature (Chi² = 809.2).",
        tier: "Core 20",
        options: [
          { value: "Irregular, Protruding teeth, Receding gums", label: "Irregular / Receding Gums", desc: "Uneven alignment, slender teeth or sensitive gums", elementHint: "Vata" },
          { value: "Medium-sized teeth, Reddish gums", label: "Medium & Reddish Gums", desc: "Regular medium teeth with warm reddish gums", elementHint: "Pitta" },
          { value: "Big, White, Strong teeth, Healthy gums", label: "Large, White & Strong", desc: "Broad enamel-rich teeth with firm pink gums", elementHint: "Kapha" },
        ],
      },
      {
        id: "Lips",
        q: "Describe natural lip fullness and hydration",
        sanskrit: "Oshtha",
        tier: "Core 20",
        options: [
          { value: "Tight, thin, dry lips which chaps easily", label: "Thin & Prone to Chapping", desc: "Narrow, dry lips needing frequent balm", elementHint: "Vata" },
          { value: "Lips are soft, medium-sized", label: "Medium & Soft", desc: "Balanced proportions, soft warm tone", elementHint: "Pitta" },
          { value: "Lips are large, soft, pink, and full", label: "Full, Soft & Pink", desc: "Generously padded, naturally moisturized", elementHint: "Kapha" },
        ],
      },
      {
        id: "Nails",
        q: "Examine natural fingernail strength and surface",
        sanskrit: "Nakha",
        tier: "Core 20",
        options: [
          { value: "Dry, Rough, Brittle, Break", label: "Dry & Brittle", desc: "Ridged, dry nails that chip or peel easily", elementHint: "Vata" },
          { value: "Sharp, Flexible, Pink, Lustrous", label: "Pink, Flexible & Sharp", desc: "Rosy nail beds, pliable with natural gloss", elementHint: "Pitta" },
          { value: "Thick, Oily, Smooth, Polished", label: "Thick, Smooth & Sturdy", desc: "Strong thick nails with smooth lustrous surface", elementHint: "Kapha" },
        ],
      },
    ],
  },
  {
    id: 4,
    title: "Diet & Digestive Fire",
    sanskrit: "Ahara–Agni Lakshana",
    accentHex: "#D1582A",
    badgeClass: "bg-[#D1582A]/10 text-[#9B3B16] border-[#D1582A]/25",
    description:
      "Assess innate digestive rhythm (Agni), instinctive taste preferences (Rasa Satmya), and daily nutritional habits.",
    questions: [
      {
        id: "Appetite",
        q: "How does natural hunger manifest daily?",
        sanskrit: "Kshudha / Agni",
        tier: "Core 20",
        options: [
          { value: "Irregular, Scanty", label: "Irregular / Variable (Vishamagni)", desc: "Fluctuates day-to-day; easy to forget meals", elementHint: "Vata" },
          { value: "Strong, Unbearable", label: "Sharp & Intense (Tikshnagni)", desc: "Strong timely hunger; irritable if delayed", elementHint: "Pitta" },
          { value: "Slow but steady", label: "Slow & Steady (Mandagni)", desc: "Mild predictable hunger; can skip meals easily", elementHint: "Kapha" },
        ],
      },
      {
        id: "Liking tastes",
        q: "Which classical taste triad (Shad Rasa) is instinctively preferred?",
        sanskrit: "Rasa Satmya",
        tier: "Core 20",
        options: [
          { value: "Sweet / Sour / Salty", label: "Sweet, Sour & Salty", desc: "Drawn to warm, rich, savoury comforting flavours", elementHint: "Vata" },
          { value: "Sweet / Bitter / Astringent", label: "Sweet, Bitter & Astringent", desc: "Drawn to cooling, crisp, fresh flavours", elementHint: "Pitta" },
          { value: "Pungent / Bitter / Astringent", label: "Pungent, Bitter & Astringent", desc: "Drawn to spicy, zesty, warming flavours", elementHint: "Kapha" },
        ],
      },
      {
        id: "Dietary Habits",
        q: "What is the patient's habitual dietary pattern?",
        sanskrit: "Ahara Vidhi",
        help: "Lifestyle context used by RAG engine to personalize Ahara recommendations.",
        tier: "Lifestyle 9",
        options: [
          { value: "vegan", label: "Plant-Based / Vegan", desc: "Excludes all animal-derived foods", elementHint: "Lifestyle" },
          { value: "vegetarian", label: "Vegetarian", desc: "Plant-forward; may include dairy/ghee", elementHint: "Lifestyle" },
          { value: "omnivorous", label: "Omnivorous", desc: "Includes both plant and animal foods", elementHint: "Lifestyle" },
        ],
      },
      {
        id: "Water Intake",
        q: "What is the typical daily hydration level?",
        sanskrit: "Udaka Sevana",
        tier: "Lifestyle 9",
        options: [
          { value: "low", label: "Low (< 4 glasses/day)", desc: "Infrequent thirst cues", elementHint: "Lifestyle" },
          { value: "moderate", label: "Moderate (4–8 glasses/day)", desc: "Balanced daily fluid consumption", elementHint: "Lifestyle" },
          { value: "high", label: "High (> 8 glasses/day)", desc: "Frequent thirst; high fluid intake", elementHint: "Lifestyle" },
        ],
      },
      {
        id: "Digestion Quality",
        q: "How comfortable and reliable is post-meal digestion?",
        sanskrit: "Koshtha / Pachana",
        tier: "Lifestyle 9",
        options: [
          { value: "weak", label: "Sensitive / Weak", desc: "Prone to bloating, gas, heaviness or acidity", elementHint: "Lifestyle" },
          { value: "moderate", label: "Moderate", desc: "Generally comfortable with occasional discomfort", elementHint: "Lifestyle" },
          { value: "strong", label: "Strong & Resilient", desc: "Digests diverse meals smoothly", elementHint: "Lifestyle" },
        ],
      },
    ],
  },
  {
    id: 5,
    title: "Lifestyle & Vikriti Modifiers",
    sanskrit: "Vihara–Ritucharya Lakshana",
    accentHex: "#C58B2A",
    badgeClass: "bg-[#C58B2A]/12 text-[#8E6114] border-[#C58B2A]/30",
    description:
      "Capture current daily rhythms, stress load, and sleep patterns to personalize Vikriti alerts and SLAMC lifestyle protocols.",
    questions: [
      {
        id: "Metabolism Type",
        q: "How would you rate current metabolic speed?",
        sanskrit: "Agni Bala",
        tier: "Lifestyle 9",
        options: [
          { value: "slow", label: "Slow", desc: "Sluggish energy turnover; easy weight retention", elementHint: "Lifestyle" },
          { value: "moderate", label: "Moderate", desc: "Steady, balanced metabolic rhythm", elementHint: "Lifestyle" },
          { value: "fast", label: "Fast", desc: "Rapid calorie burn; quick hunger return", elementHint: "Lifestyle" },
        ],
      },
      {
        id: "Climate Preference",
        q: "Which environmental climate feels most restorative?",
        sanskrit: "Desha–Kala Satmya",
        tier: "Lifestyle 9",
        options: [
          { value: "cool", label: "Cool Climates", desc: "Thrives in crisp, cool weather; dislikes heat", elementHint: "Lifestyle" },
          { value: "moderate", label: "Temperate / Moderate", desc: "Most comfortable in mild seasons", elementHint: "Lifestyle" },
          { value: "warm", label: "Warm Climates", desc: "Loves warmth; uncomfortable in cold or dampness", elementHint: "Lifestyle" },
        ],
      },
      {
        id: "Stress Levels",
        q: "What is the patient's current psychological stress load?",
        sanskrit: "Manasika Vega",
        tier: "Lifestyle 9",
        options: [
          { value: "low", label: "Low Stress", desc: "Calm baseline; rarely overwhelmed", elementHint: "Lifestyle" },
          { value: "moderate", label: "Moderate Stress", desc: "Periodic pressure; mostly manageable", elementHint: "Lifestyle" },
          { value: "high", label: "High Stress", desc: "Frequent anxiety, tension or mental fatigue", elementHint: "Lifestyle" },
        ],
      },
      {
        id: "Sleep Patterns",
        q: "Describe typical nightly sleep duration and depth",
        sanskrit: "Nidra",
        tier: "Lifestyle 9",
        options: [
          { value: "short", label: "Short / Light (< 6 hrs)", desc: "Difficulty falling asleep or frequent waking", elementHint: "Lifestyle" },
          { value: "moderate", label: "Moderate (6–8 hrs)", desc: "Restorative sleep; wakes refreshed", elementHint: "Lifestyle" },
          { value: "long", label: "Long / Heavy (> 8 hrs)", desc: "Deep prolonged sleep; morning grogginess", elementHint: "Lifestyle" },
        ],
      },
      {
        id: "Physical Activity Level",
        q: "What is the current daily movement level?",
        sanskrit: "Vyayama",
        tier: "Lifestyle 9",
        options: [
          { value: "sedentary", label: "Sedentary", desc: "Mostly desk-bound; minimal structured exercise", elementHint: "Lifestyle" },
          { value: "moderate", label: "Moderately Active", desc: "Regular walking or light workouts", elementHint: "Lifestyle" },
          { value: "high", label: "Highly Active", desc: "Frequent vigorous training or athletic lifestyle", elementHint: "Lifestyle" },
        ],
      },
      {
        id: "Skin Sensitivity",
        q: "How reactive is the skin to oils, sun, or seasonal shifts?",
        sanskrit: "Twak Samvedana",
        tier: "Lifestyle 9",
        options: [
          { value: "sensitive", label: "Very Sensitive", desc: "Reacts quickly to topicals, heat or allergens", elementHint: "Lifestyle" },
          { value: "normal", label: "Normal", desc: "Tolerates standard skincare comfortably", elementHint: "Lifestyle" },
          { value: "insensitive", label: "Resilient", desc: "Rarely irritated; thick protective barrier", elementHint: "Lifestyle" },
        ],
      },
    ],
  },
];

export const TOTAL_QUESTIONS = WIZARD_STEPS.reduce((acc, s) => acc + s.questions.length, 0);
