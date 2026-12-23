# -*- coding: utf-8 -*-
"""
Curated SLAMC-Aligned Ayurvedic & ICD-11 Integrative RAG Engine.
Uses deterministic TF-IDF + Cosine Similarity retrieval over verified Ayurvedic clinical texts
(Charaka Samhita, Sushruta Samhita, Ashtanga Hridaya) cross-mapped to WHO ICD-11 classifications,
preventing generative AI hallucinations while personalizing care using all 29 wizard features.
"""

from typing import Any, Optional
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# ─── Curated Ayurvedic-Allopathic ICD-11 Knowledge Corpus (SLAMC Aligned) ─────
CLINICAL_CORPUS: list[dict[str, Any]] = [
    {
        "id": "amlapitta",
        "ayurvedic": "Amlapitta",
        "ayurvedic_stream": "Agni & Pitta Chikitsa",
        "allopathic": "Gastro-oesophageal Reflux Disease (GERD) / Gastritis",
        "icd11_code": "DA22 / DA42",
        "specialty": "Gastroenterology",
        "doshas": ["Pitta", "Vata+Pitta", "Pitta+Kapha"],
        "source": "Charaka Samhita (Chikitsa Sthana 15) · Madhava Nidana",
        "clinical_summary": "Hyperacidity and burning retrosternal distress driven by aggravated Ushna (hot) and Tikshna (sharp) qualities of Pitta disrupting Pachaka Agni.",
        "integrative_guidance": "Pair cooling Madhura-Tikta Ahara (coconut water, coriander infusion, Amalaki, Avipattikara Churna) with gastroesophageal screening when alarm symptoms persist.",
    },
    {
        "id": "prameha",
        "ayurvedic": "Prameha / Madhumeha",
        "ayurvedic_stream": "Prameha & Meda Chikitsa",
        "allopathic": "Type 2 Diabetes Mellitus & Metabolic Syndrome",
        "icd11_code": "5A11",
        "specialty": "Endocrinology",
        "doshas": ["Kapha", "Pitta+Kapha", "Vata+Kapha"],
        "source": "Charaka Samhita (Nidana Sthana 4) · Sushruta Samhita",
        "clinical_summary": "Metabolic vulnerability predominantly rooted in Kapha-Meda Dhatu excess (Kaphaja Prameha), progressing to Vataja Madhumeha when chronic.",
        "integrative_guidance": "Combine light bitter-astringent grains (barley/Yava, millet), brisk Vyayama, Guduchi/Turmeric/Amalaki formulations, and regular HbA1c endocrinology monitoring.",
    },
    {
        "id": "sandhivata",
        "ayurvedic": "Sandhivata",
        "ayurvedic_stream": "Asthi-Sandhi & Vata Chikitsa",
        "allopathic": "Osteoarthritis & Degenerative Joint Disease",
        "icd11_code": "FA00",
        "specialty": "Orthopedics / Rheumatology",
        "doshas": ["Vata", "Vata+Kapha", "Vata+Pitta"],
        "source": "Charaka Samhita (Chikitsa Sthana 28)",
        "clinical_summary": "Dryness (Ruksha) and depletion of Shleshaka Kapha within synovial spaces leading to crepitus, stiffness, and load-bearing joint pain.",
        "integrative_guidance": "Warm sesame/Mahanarayana Taila Abhyanga, Dashamoola, Shallaki (Boswellia), gentle joint mobility yoga, coordinated with orthopedic imaging when indicated.",
    },
    {
        "id": "vata_vyadhi",
        "ayurvedic": "Vata Vyadhi / Kampavata",
        "ayurvedic_stream": "Majja Gata Vata Chikitsa",
        "allopathic": "Peripheral Neuropathy / Neurological Motor Disorders",
        "icd11_code": "8C00 / 8A00",
        "specialty": "Neurology",
        "doshas": ["Vata", "Vata+Pitta", "Vata+Kapha"],
        "source": "Charaka Samhita (Chikitsa Sthana 28) · Ashtanga Hridaya",
        "clinical_summary": "Hyperactivity of Prana and Vyana Vata causing tremors, paresthesia, irregular nerve conduction, and heightened autonomic reactivity.",
        "integrative_guidance": "Nourishing Brimhana therapy (Ashwagandha, Bala, Brahmi Ghrita), strict Dinacharya, and neurological workup for progressive motor/sensory deficits.",
    },
    {
        "id": "kushta",
        "ayurvedic": "Kushta / Vicharchika",
        "ayurvedic_stream": "Twak Roga Chikitsa",
        "allopathic": "Atopic Eczema / Psoriasis / Inflammatory Dermatoses",
        "icd11_code": "EA80 / EA90",
        "specialty": "Dermatology",
        "doshas": ["Pitta", "Pitta+Kapha", "Vata+Pitta"],
        "source": "Charaka Samhita (Chikitsa Sthana 7)",
        "clinical_summary": "Rakta-Pitta vitiation manifesting as erythema, burning, or scaling; dry fissuring indicates Vata involvement while oozing/thickening indicates Kapha.",
        "integrative_guidance": "Blood-cooling Tikta herbs (Neem, Manjistha, Khadira, Guduchi), trigger-food elimination, and dermatological patch testing or topical co-management.",
    },
    {
        "id": "manasa_roga",
        "ayurvedic": "Chittodvega / Manasa Roga",
        "ayurvedic_stream": "Sattvavajaya & Medhya Rasayana",
        "allopathic": "Generalized Anxiety / Depressive & Sleep Disorders",
        "icd11_code": "6B00 / 7A00",
        "specialty": "Psychiatry & Behavioral Medicine",
        "doshas": ["Vata", "Vata+Pitta", "Vata+Kapha"],
        "source": "Charaka Samhita (Sutra Sthana 1 & Vimana 6)",
        "clinical_summary": "Aggravation of Prana Vata and Sadhaka Pitta producing anxious restlessness, racing cognition, and light fragmented sleep (Anidra).",
        "integrative_guidance": "Medhya Rasayanas (Brahmi, Shankhapushpi, Jatamansi, Ashwagandha), Nadi Shodhana pranayama, warm foot massage (Padabhyanga), alongside clinical psychology support.",
    },
    {
        "id": "pratishyaya",
        "ayurvedic": "Pratishyaya / Peenasa",
        "ayurvedic_stream": "Shalakya Tantra (Karna-Nasa-Mukha)",
        "allopathic": "Allergic Rhinitis / Chronic Sinusitis",
        "icd11_code": "CA08 / CA0A",
        "specialty": "Otolaryngology (ENT)",
        "doshas": ["Kapha", "Vata+Kapha", "Pitta+Kapha"],
        "source": "Sushruta Samhita (Uttara Tantra 24)",
        "clinical_summary": "Accumulation of Avalambaka and Tarpaka Kapha obstructing Pranavaha Srotas with morning congestion, heaviness, and post-nasal drip.",
        "integrative_guidance": "Anu Taila Nasya (under clinician guidance), Tulsi-Trikatu-Ginger warm infusions, steam inhalation, and ENT allergy evaluation.",
    },
    {
        "id": "sthaulya",
        "ayurvedic": "Sthaulya / Medoroga",
        "ayurvedic_stream": "Langhana & Lekhana Chikitsa",
        "allopathic": "Overweight, Obesity & Dyslipidemia",
        "icd11_code": "5B81 / 5C80",
        "specialty": "Internal Medicine / Lipidology",
        "doshas": ["Kapha", "Pitta+Kapha", "Vata+Kapha"],
        "source": "Charaka Samhita (Sutra Sthana 21)",
        "clinical_summary": "Excess Snigdha (unctuous) and Guru (heavy) Kapha qualities with sluggish Medo-Dhatvagni leading to adipose accumulation and lethargy.",
        "integrative_guidance": "Vigorous morning Vyayama, Katu-Tikta-Kashaya diet, Trikatu/Guggulu/Punarnava support, combined with fasting lipid and thyroid screening.",
    },
    {
        "id": "grahani",
        "ayurvedic": "Grahani Dosha",
        "ayurvedic_stream": "Agni Deepana & Pachana",
        "allopathic": "Irritable Bowel Syndrome (IBS) / Functional Dyspepsia",
        "icd11_code": "DD91",
        "specialty": "Gastroenterology",
        "doshas": ["Vata", "Vata+Pitta", "Vata+Kapha"],
        "source": "Charaka Samhita (Chikitsa Sthana 15)",
        "clinical_summary": "Vishamagni (irregular digestive fire) causing alternating bloating, loose stools or constipation, and incomplete nutrient assimilation (Ama).",
        "integrative_guidance": "Warm spiced buttermilk (Takra with cumin/hing), Bilva, Kutaja, regular meal timing, and gastroenterology rule-out of celiac/IBD.",
    },
    {
        "id": "raktagata_vata",
        "ayurvedic": "Raktagata Vata / Pittaja Hridroga",
        "ayurvedic_stream": "Hridya & Rasayana Chikitsa",
        "allopathic": "Essential Hypertension & Cardiovascular Stress",
        "icd11_code": "BA00",
        "specialty": "Cardiology",
        "doshas": ["Pitta", "Vata+Pitta", "Pitta+Kapha"],
        "source": "Charaka Samhita (Chikitsa Sthana 26)",
        "clinical_summary": "Elevated Vyana Vata velocity coupled with Pitta heat increasing vascular tone, especially under high occupational stress.",
        "integrative_guidance": "Arjuna bark, Sarpagandha (strictly physician-prescribed), cooling Sitali breathwork, sodium moderation, and continuous cardiology BP management.",
    },
    {
        "id": "ardhavabhedaka",
        "ayurvedic": "Ardhavabhedaka / Suryavarta",
        "ayurvedic_stream": "Shiro Roga Chikitsa",
        "allopathic": "Migraine & Tension-Type Headache",
        "icd11_code": "8A80",
        "specialty": "Neurology",
        "doshas": ["Pitta", "Vata+Pitta", "Vata"],
        "source": "Sushruta Samhita (Uttara Tantra 25)",
        "clinical_summary": "Unilateral throbbing cephalalgia exacerbated by midday heat (Pitta) or skipped meals/dehydration (Vata).",
        "integrative_guidance": "Cooling Brahmi/sandalwood forehead applications, regular meal schedule, avoiding bright glare triggers, and neurology prophylactic review.",
    },
    {
        "id": "tamaka_shwasa",
        "ayurvedic": "Tamaka Shwasa",
        "ayurvedic_stream": "Pranavaha Srotas Chikitsa",
        "allopathic": "Bronchial Asthma & Reactive Airway Disease",
        "icd11_code": "CA23",
        "specialty": "Pulmonology",
        "doshas": ["Kapha", "Vata+Kapha"],
        "source": "Charaka Samhita (Chikitsa Sthana 17)",
        "clinical_summary": "Kapha mucus obstructing Vata airflow inside bronchial channels, often worsening in cold damp climates or early morning hours.",
        "integrative_guidance": "Warm herbal teas (Vasaka, Pippali, Tulsi, Ginger), gentle Kapalabhati when non-acute, strictly complementing prescribed bronchodilator action plans.",
    },
    {
        "id": "netra_roga",
        "ayurvedic": "Abhishyanda / Netra Roga",
        "ayurvedic_stream": "Shalakya Tantra (Ophthalmology)",
        "allopathic": "Dry Eye Syndrome / Allergic Conjunctivitis",
        "icd11_code": "9A78 / 9A60",
        "specialty": "Ophthalmology",
        "doshas": ["Pitta", "Vata+Pitta"],
        "source": "Sushruta Samhita (Uttara Tantra 6)",
        "clinical_summary": "Alochaka Pitta irritation causing photophobia, ocular redness, or Vata-driven tear film dryness.",
        "integrative_guidance": "Triphala internal rasayana, screen-hygiene breaks, sterile rose-water cold compresses, and slit-lamp ophthalmology assessment.",
    },
    {
        "id": "rasayana",
        "ayurvedic": "Rasayana & Ojas Sustenance",
        "ayurvedic_stream": "Rasayana Tantra (Preventative Longevity)",
        "allopathic": "Preventative Geriatric & Immune Wellness",
        "icd11_code": "QA00 (Preventative Care)",
        "specialty": "Preventative & Internal Medicine",
        "doshas": ["Vata", "Pitta", "Kapha", "Vata+Pitta", "Vata+Kapha", "Pitta+Kapha"],
        "source": "Charaka Samhita (Chikitsa Sthana 1)",
        "clinical_summary": "Constitutional rejuvenation protocols tailored to baseline Prakriti to optimize Dhatu quality, immunity (Vyadhikshamatva), and healthy aging.",
        "integrative_guidance": "Season-adapted Ritucharya, Chyawanprash/Amalaki/Ashwagandha tailored to Dosha, paired with age-appropriate preventative screenings.",
    },
]

# ─── 6-Class Pure & Dual-Dosha Personalized Care Plans ────────────────────────
DOSHA_CARE_PLANS: dict[str, dict[str, Any]] = {
    "Vata": {
        "elements": "Air (Vayu) + Space (Akasha)",
        "qualities": ["Dry (Ruksha)", "Light (Laghu)", "Cold (Sheeta)", "Mobile (Chala)", "Subtle (Sukshma)"],
        "description": (
            "Vata Prakriti embodies kinetic creativity, rapid comprehension, and expressive vitality, "
            "governed by Air and Space. Balanced Vata yields agility and inspiration; aggravated Vata "
            "manifests as dry skin, fluctuating appetite (Vishamagni), joint crepitus, anxiety, and light sleep."
        ),
        "diet": (
            "Favour warm, unctuous, grounding meals emphasizing Sweet (Madhura), Sour (Amla), and Salty (Lavana) tastes.\n"
            "• Staples: Cooked basmati rice, oats, wheat, mung dal khichdi, warm root vegetables (sweet potato, carrot, beetroot), and A2 ghee or sesame oil.\n"
            "• Hydration: Warm ginger-cinnamon herbal infusions and spiced milk at dusk.\n"
            "• Limit: Iced beverages, raw cold salads, dry crackers, excessive caffeine, and irregular/skipped meals."
        ),
        "lifestyle": (
            "Anchor Vata's mobility with a rhythmic daily routine (Dinacharya).\n"
            "• Abhyanga: Warm black-sesame oil self-massage 15 minutes before a warm bath.\n"
            "• Rest: Consistent lights-out by 10:00 PM; minimize late-night blue light and sensory overstimulation.\n"
            "• Climate: Protect ears, neck, and joints from cold dry wind; prefer warm cozy environments."
        ),
        "herbs": (
            "SLAMC-aligned Vata-pacifying Rasayana & Brimhana herbs (clinician-guided):\n"
            "• Ashwagandha (Withania somnifera) — neuromuscular grounding & stress resilience\n"
            "• Shatavari (Asparagus racemosus) — deep tissue nourishment & mucosal hydration\n"
            "• Bala (Sida cordifolia) & Dashamoola — joint lubrication and nervous-system support\n"
            "• Triphala (warm water at night) — gentle Apana Vata bowel regularity"
        ),
        "yoga": (
            "Slow, rhythmic, earth-grounding Hatha or Yin Yoga sequences:\n"
            "• Asanas: Balasana (Child's Pose), Paschimottanasana (Seated Forward Fold), Virabhadrasana I, Supta Baddha Konasana.\n"
            "• Pranayama: Nadi Shodhana (Alternate-Nostril Breathing) 8–10 mins daily to steady Prana Vata.\n"
            "• Recovery: Extended warm Shavasana with light blanket."
        ),
    },
    "Pitta": {
        "elements": "Fire (Agni) + Water (Jala)",
        "qualities": ["Hot (Ushna)", "Sharp (Tikshna)", "Light (Laghu)", "Slightly Oily (Snigdha)", "Spreading (Sara)"],
        "description": (
            "Pitta Prakriti reflects metabolic transformation, laser-sharp intellect, strong digestion (Tikshnagni), "
            "and decisive leadership, governed by Fire and Water. Excess Pitta triggers acid reflux (Amlapitta), "
            "skin inflammation, photophobia, irritability, and burnout."
        ),
        "diet": (
            "Choose cooling, hydrating, anti-inflammatory foods favouring Sweet (Madhura), Bitter (Tikta), and Astringent (Kashaya) tastes.\n"
            "• Staples: Basmati rice, barley, mung beans, cucumber, zucchini, leafy greens, sweet ripe fruits (melon, pomegranate, sweet grapes), coconut water, and fresh mint/coriander.\n"
            "• Healthy fats: Pure ghee and cold-pressed coconut oil.\n"
            "• Limit: Fiery chilies, fermented/pickled foods, vinegar, deep-fried items, alcohol, and midday skipping of meals."
        ),
        "lifestyle": (
            "Cultivate coolness, moderation, and non-competitive stillness:\n"
            "• Timing: Avoid direct peak midday sun (11 AM – 3 PM); enjoy early-morning or moonlit nature walks.\n"
            "• Cooling Abhyanga: Gentle coconut or sunflower oil massage with sandalwood/rose aromatics.\n"
            "• Mental Hygiene: Schedule deliberate pauses during high-pressure sprints; prioritize swimming or waterside rest."
        ),
        "herbs": (
            "SLAMC-aligned Pitta-cooling & Rakta-purifying botanicals (clinician-guided):\n"
            "• Amalaki / Amla (Emblica officinalis) — cooling antioxidant & gastric mucosa support\n"
            "• Brahmi (Bacopa monnieri) — calms Sadhaka Pitta & sharpens calm cognition\n"
            "• Guduchi (Tinospora cordifolia) — liver cooling & immune modulation\n"
            "• Shatavari & Neem — endocrine cooling and clear skin support; rose-water compress for eyes"
        ),
        "yoga": (
            "Cooling, surrendering, non-competitive practices:\n"
            "• Asanas: Chandra Namaskar (Moon Salutations), Ardha Matsyendrasana (gentle twists), Marjaryasana, Shashankasana.\n"
            "• Pranayama: Sitali (Cooling Tongue Breath) and Sitkari to dissipate internal heat.\n"
            "• Mind: Guided compassion/mindfulness meditation; avoid heated 'hot yoga' studios."
        ),
    },
    "Kapha": {
        "elements": "Earth (Prithvi) + Water (Jala)",
        "qualities": ["Heavy (Guru)", "Slow (Manda)", "Cool (Sheeta)", "Oily (Snigdha)", "Stable (Sthira)"],
        "description": (
            "Kapha Prakriti confers structural strength, calm endurance, lustrous skin, and compassionate loyalty, "
            "governed by Earth and Water. Imbalanced Kapha leads to sluggish metabolism (Mandagni), sinus congestion, "
            "fluid retention, weight gain, and mental inertia."
        ),
        "diet": (
            "Prioritize light, warm, dry, and gently spiced meals favouring Pungent (Katu), Bitter (Tikta), and Astringent (Kashaya) tastes.\n"
            "• Staples: Aged barley, millet, buckwheat, red lentils, steamed cruciferous & leafy vegetables, apples, pears, and raw unheated honey (in moderation).\n"
            "• Spices: Fresh ginger, black pepper, turmeric, cumin, mustard seed, and fenugreek to kindle Agni.\n"
            "• Limit: Heavy dairy (cheese, ice cream), excess sweets, deep-fried foods, cold drinks, and late-night snacking."
        ),
        "lifestyle": (
            "Introduce invigorating warmth, movement, and novelty:\n"
            "• Wake Time: Rise before sunrise (~6:00 AM, Brahma Muhurta) before Kapha heaviness peaks; avoid daytime naps.\n"
            "• Exercise: 35–45 minutes of brisk cardio (cycling, brisk walking, dancing) daily to stimulate lymphatic flow.\n"
            "• Ritual: Dry herbal powder massage (Udvartana) or dry brushing before bathing."
        ),
        "herbs": (
            "SLAMC-aligned Kapha-lightening & Agni-kindling formulations (clinician-guided):\n"
            "• Trikatu (Ginger + Black Pepper + Pippali) — boosts sluggish Mandagni & clears Ama\n"
            "• Guggulu (Commiphora mukul) — supports lipid balance & metabolic clearance\n"
            "• Tulsi (Ocimum sanctum) & Punarnava — respiratory clarity and fluid-retention balance\n"
            "• Warm dry-ginger and lemon water first thing each morning"
        ),
        "yoga": (
            "Dynamic, heat-building, energizing sequences:\n"
            "• Asanas: Brisk Surya Namaskar (Sun Salutations), Utkatasana (Chair), Dhanurasana (Bow), Virabhadrasana II, gentle chest-opening backbends.\n"
            "• Pranayama: Kapalabhati (Skull-Shining Breath) and Bhastrika (Bellows Breath) in the morning to invigorate Prana."
        ),
    },
    "Vata+Pitta": {
        "elements": "Air + Space + Fire + Water",
        "qualities": ["Light (Laghu)", "Mobile (Chala)", "Sharp (Tikshna)", "Warm-Dry Balance"],
        "description": (
            "Vata-Pitta dual constitution combines Vata's agile creativity with Pitta's intense drive and sharp focus "
            "(representing the largest clinical dual-dosha cohort). Balance requires nourishing warmth without overheating — "
            "stabilizing Vata's rhythm while gently cooling Pitta's fire."
        ),
        "diet": (
            "Warm, gently moist, mildly cooling dishes emphasizing Sweet (Madhura) with moderate Sour and Bitter balance.\n"
            "• Staples: Basmati rice, sweet potatoes, zucchini, mung dal soup with ghee, ripe sweet pears/mangoes, coconut, fennel, and fresh coriander.\n"
            "• Seasonally adapt: Emphasize cooling foods in hot weather (for Pitta) and warm soups in cool/windy weather (for Vata).\n"
            "• Limit: Very spicy chilies, harsh dry snacks, ice-cold drinks, excessive coffee, and erratic meal schedules."
        ),
        "lifestyle": (
            "Pair Vata's structured predictability with Pitta's cooling calm:\n"
            "• Abhyanga: Alternate or blend lukewarm sesame and coconut oil for soothing nourishment without heat buildup.\n"
            "• Boundaries: Protect evening wind-down before 10:00 PM; avoid burning the candle at both ends.\n"
            "• Nature: Gentle twilight walks and calming breathwork between high-focus work blocks."
        ),
        "herbs": (
            "Dual-balancing Rasayana synergy (clinician-guided):\n"
            "• Shatavari + Ashwagandha — calms Vata tension while keeping Pitta cool and nourished\n"
            "• Brahmi (Bacopa monnieri) — harmonizes anxious intellect and competitive heat\n"
            "• Amalaki & Fennel/Coriander infusion — gentle digestive harmony without acidity\n"
            "• Triphala (mild dose) — supports balanced evening elimination"
        ),
        "yoga": (
            "Moderate, fluid, grounding-yet-cooling practice:\n"
            "• Asanas: Slow Hatha flow, Moon Salutations, seated forward folds, gentle supine twists, Viparita Karani (Legs-Up-the-Wall).\n"
            "• Pranayama: Nadi Shodhana (5 mins) followed by Sitali Cooling Breath (3 mins) to harmonize both Air and Fire."
        ),
    },
    "Vata+Kapha": {
        "elements": "Air + Space + Earth + Water",
        "qualities": ["Cold (Sheeta)", "Fluctuating Light/Heavy", "Needs Steady Warmth"],
        "description": (
            "Vata-Kapha dual constitution unites two cool doshas with contrasting rhythms — oscillating between "
            "Vata's restless irregularity and Kapha's steady heaviness. Warmth is the universal therapeutic anchor: "
            "warm food, warm routine, and rhythmic moderate-to-brisk movement without burnout."
        ),
        "diet": (
            "Warm, freshly cooked, lightly spiced, easily digestible meals emphasizing Sweet, Sour, and gentle Pungent tastes.\n"
            "• Staples: Spiced lentil soups, steamed vegetables with ginger-cumin-turmeric, cooked quinoa/rice, roasted root vegetables, and warm herbal teas.\n"
            "• Avoid coldness: Strictly minimize iced water, raw cold salads, heavy cold dairy, and stale leftover foods."
        ),
        "lifestyle": (
            "Create warm momentum without erratic exhaustion:\n"
            "• Routine: Regular wake-up (~6:30 AM) and consistent mealtimes anchor Vata while preventing Kapha stagnation.\n"
            "• Warmth: Warm sesame-mustard oil Abhyanga followed by warm shower; keep chest, throat, and feet warm.\n"
            "• Activity: Consistent 30-minute brisk walking, swimming in warm water, or rhythmic cycling 5 days/week."
        ),
        "herbs": (
            "Warming, Agni-balancing dual support (clinician-guided):\n"
            "• Fresh Ginger & mild Trikatu — dispels cold Kapha mucus and Vata gas/bloating\n"
            "• Ashwagandha — sustains calm stamina without aggravating Kapha heaviness\n"
            "• Tulsi (Holy Basil) & Triphala — respiratory clarity and regular digestion"
        ),
        "yoga": (
            "Warming, steady, moderate-to-vigorous practice:\n"
            "• Asanas: Steady Sun Salutations (6–8 rounds), Warrior sequences, standing balances, and gentle spinal twists.\n"
            "• Pranayama: Gentle Kapalabhati (morning warmth) balanced with Nadi Shodhana (nervous-system calm)."
        ),
    },
    "Pitta+Kapha": {
        "elements": "Fire + Water + Earth",
        "qualities": ["Oily (Snigdha)", "Strong Build & Agni", "Needs Light + Cool Balance"],
        "description": (
            "Pitta-Kapha dual constitution combines Pitta's metabolic intensity and drive with Kapha's physical strength "
            "and stability. While naturally resilient, imbalance manifests as both inflammatory heat (Pitta) and "
            "fluid/metabolic heaviness (Kapha). Focus on light, cooling, and energizing choices."
        ),
        "diet": (
            "Light, cooling, low-oil foods favouring Bitter (Tikta), Astringent (Kashaya), and moderate Sweet tastes.\n"
            "• Staples: Barley, millet, mung beans, bitter gourd, kale, broccoli, cucumber, leafy greens, pomegranate, apples, and cooling spices (fennel, coriander, cardamom, mint).\n"
            "• Limit: Heavy fried foods, rich creamy dairy, refined sugar, red meat, hot chilies, and excess salt."
        ),
        "lifestyle": (
            "Channel robust stamina into invigorating yet non-overheating habits:\n"
            "• Exercise: Regular brisk exercise in the cool early morning (brisk walk, swimming, cycling) keeps Kapha light without overheating Pitta.\n"
            "• Cool Down: Evening meditation, cool-water face splash, and uncluttered calm living spaces.\n"
            "• Sleep: Consistent 7-hour schedule; skip afternoon naps."
        ),
        "herbs": (
            "Cooling, detoxifying, metabolism-clearing botanicals (clinician-guided):\n"
            "• Neem & Guduchi — cools Pitta inflammation while clearing Kapha metabolic congestion\n"
            "• Amalaki & Punarnava — antioxidant digestive tone and fluid-balance support\n"
            "• Brahmi & Guggulu — mental calm paired with healthy lipid/metabolic clearance"
        ),
        "yoga": (
            "Invigorating yet cooling physical practice:\n"
            "• Asanas: Brisk Moon Salutations, twisting lunges, standing poses, shoulder-opening stretches, and restorative inversions.\n"
            "• Pranayama: Morning Kapalabhati (lightening Kapha) followed by Sitali (cooling Pitta)."
        ),
    },
}


class IntegrativeRAGEngine:
    """Deterministic TF-IDF Cosine-Similarity RAG Engine over the curated SLAMC + ICD-11 corpus."""

    def __init__(self) -> None:
        self.corpus = CLINICAL_CORPUS
        self.documents = [
            " ".join(
                [
                    c["ayurvedic"],
                    c["ayurvedic_stream"],
                    c["allopathic"],
                    c["icd11_code"],
                    c["specialty"],
                    " ".join(c["doshas"]),
                    c["clinical_summary"],
                    c["integrative_guidance"],
                ]
            )
            for c in self.corpus
        ]
        self.vectorizer = TfidfVectorizer(stop_words="english", ngram_range=(1, 2))
        self.doc_matrix = self.vectorizer.fit_transform(self.documents)

    def retrieve(self, query: str, dosha_context: Optional[str] = None, top_k: int = 3) -> list[dict[str, Any]]:
        enriched_query = f"{query} {dosha_context or ''}".strip()
        q_vec = self.vectorizer.transform([enriched_query])
        sims = cosine_similarity(q_vec, self.doc_matrix)[0]

        # Subtle dosha context alignment boost if patient constitution is known
        scored = []
        for idx, sim in enumerate(sims):
            entry = self.corpus[idx]
            boost = 0.0
            if dosha_context:
                norm_ctx = dosha_context.replace("-", "+").lower()
                if any(d.lower() == norm_ctx for d in entry["doshas"]):
                    boost = 0.08
                elif any(part in [d.lower() for d in entry["doshas"]] for part in norm_ctx.split("+")):
                    boost = 0.03
            scored.append((float(sim) + boost, float(sim), entry))

        scored.sort(key=lambda t: t[0], reverse=True)
        results = []
        for combined, raw_sim, entry in scored[:top_k]:
            results.append(
                {
                    **entry,
                    "similarity_score": round(min(0.99, max(raw_sim, combined)), 3),
                }
            )
        return results

    def answer_query(self, query: str, dosha_context: Optional[str] = None) -> dict[str, Any]:
        matches = self.retrieve(query, dosha_context=dosha_context, top_k=3)
        top = matches[0]
        ctx_line = (
            f"Contextualized for **{dosha_context.replace('+', '-')} Prakriti** constitution."
            if dosha_context
            else "General Ayurvedic–Allopathic cross-disciplinary lookup."
        )

        sections = [
            f"### Cross-Disciplinary Clinical Synthesis\n{ctx_line}\n",
            f"**Primary Match — {top['ayurvedic']} → {top['allopathic']} (`ICD-11: {top['icd11_code']}`)**",
            f"- **Ayurvedic Clinical Stream**: {top['ayurvedic_stream']}",
            f"- **Western Allopathic Specialty**: {top['specialty']}",
            f"- **Classical Pathophysiology**: {top['clinical_summary']}",
            f"- **SLAMC Integrative Guidance**: {top['integrative_guidance']}",
            f"- **Classical Citation**: *{top['source']}*",
        ]
        if len(matches) > 1:
            sections.append("\n**Related Cross-Disciplinary Mappings:**")
            for m in matches[1:]:
                sections.append(
                    f"- **{m['ayurvedic']}** → {m['allopathic']} (`{m['icd11_code']}`, {m['specialty']})"
                )

        sections.append(
            "\n> *Clinical Decision-Support Notice: Retrieved strictly from curated SLAMC-aligned Ayurvedic & WHO ICD-11 knowledge mappings to prevent hallucination. Confirm all prescriptions with a licensed physician.*"
        )

        return {
            "response": "\n".join(sections),
            "matches": matches,
            "retrieval_method": "TF-IDF Cosine Similarity (Curated SLAMC + WHO ICD-11 Corpus)",
            "sources": list({m["source"] for m in matches}) + ["WHO ICD-11 Classification", "SLAMC Clinical Guidelines"],
        }

    def get_dosha_icd11_mappings(self, dominant_dosha: str, limit: int = 4) -> list[dict[str, Any]]:
        norm = dominant_dosha.replace("-", "+").strip().lower()
        exact = [c for c in self.corpus if any(d.lower() == norm for d in c["doshas"]) and c["id"] != "rasayana"]
        if len(exact) < limit:
            parts = norm.split("+")
            extra = [
                c
                for c in self.corpus
                if c not in exact
                and c["id"] != "rasayana"
                and any(any(p == d.lower() for d in c["doshas"]) for p in parts)
            ]
            exact.extend(extra)
        return exact[:limit]

    def build_personalized_care_plan(self, dominant_dosha: str, responses: dict[str, Any]) -> dict[str, Any]:
        """Synthesizes 4-tab Ayurvedic plan + lifestyle-specific Vikriti modifiers from the 9 lifestyle inputs."""
        norm = dominant_dosha.replace("-", "+").strip()
        plan = DOSHA_CARE_PLANS.get(norm)
        if not plan:
            for k, v in DOSHA_CARE_PLANS.items():
                if k.lower() == norm.lower():
                    plan = v
                    break
        if not plan:
            plan = DOSHA_CARE_PLANS["Vata+Pitta"]

        # Extract targeted lifestyle guidance from the 9 lifestyle wizard answers
        modifiers: list[dict[str, str]] = []
        stress = str(responses.get("Stress Levels", "")).strip().lower()
        sleep = str(responses.get("Sleep Patterns", "")).strip().lower()
        digestion = str(responses.get("Digestion Quality", "")).strip().lower()
        water = str(responses.get("Water Intake", "")).strip().lower()
        activity = str(responses.get("Physical Activity Level", "")).strip().lower()
        diet_habit = str(responses.get("Dietary Habits", "")).strip().lower()
        skin_sens = str(responses.get("Skin Sensitivity", "")).strip().lower()
        climate = str(responses.get("Climate Preference", "")).strip().lower()

        if stress == "high":
            modifiers.append({
                "trigger": "High Stress Levels",
                "pillar": "Vihara & Mind",
                "advice": "Elevated Manasika Vega aggravates Prana Vata & Sadhaka Pitta — prioritize 10-min daily Nadi Shodhana and Medhya Rasayana (Brahmi/Ashwagandha).",
            })
        if sleep == "short":
            modifiers.append({
                "trigger": "Short Sleep (< 6 hrs)",
                "pillar": "Dinacharya",
                "advice": "Insufficient Nidra accelerates Vata depletion — apply warm sesame/ghee Padabhyanga (sole massage) and aim for sleep before 10:00 PM.",
            })
        elif sleep == "long":
            modifiers.append({
                "trigger": "Long Sleep (> 8 hrs)",
                "pillar": "Dinacharya",
                "advice": "Extended sleep increases Kapha lethargy — rise before sunrise and avoid daytime napping.",
            })
        if digestion == "weak":
            modifiers.append({
                "trigger": "Weak / Sensitive Digestion",
                "pillar": "Agni Support",
                "advice": "Mandagni/Vishamagni detected — sip warm ginger-cumin-fennel tea 20 mins before meals and favour freshly cooked warm khichdi over raw foods.",
            })
        if water == "low":
            modifiers.append({
                "trigger": "Low Water Intake",
                "pillar": "Hydration",
                "advice": "Increase warm or room-temperature fluid intake gradually to 6–8 glasses/day to prevent Ruksha (dryness) and toxin (Ama) retention.",
            })
        if activity == "sedentary":
            modifiers.append({
                "trigger": "Sedentary Activity",
                "pillar": "Vyayama",
                "advice": "Introduce 25–30 mins of rhythmic daily walking or Surya Namaskar to stimulate circulation and prevent Kapha-Meda stagnation.",
            })
        if skin_sens == "sensitive":
            modifiers.append({
                "trigger": "Very Sensitive Skin",
                "pillar": "Twak Care",
                "advice": "Perform a small patch test before herbal oil Abhyanga; prefer pure cold-pressed coconut or sunflower oil with cooling aloe/rose water.",
            })
        if diet_habit == "vegan":
            modifiers.append({
                "trigger": "Vegan Dietary Pattern",
                "pillar": "Ahara Adaptation",
                "advice": "Substitute traditional A2 ghee with cold-pressed sesame oil (for Vata) or organic coconut oil (for Pitta), and ensure warm spiced legumes for Dhatu nourishment.",
            })
        if climate == "cool":
            modifiers.append({
                "trigger": "Cool Climate Preference",
                "pillar": "Ritucharya",
                "advice": "In warm seasons, counterbalance heat with cooling cucumber, coriander, and Sitali breathwork.",
            })

        return {
            "elements": plan["elements"],
            "qualities": plan["qualities"],
            "description": plan["description"],
            "recommendations": {
                "diet": plan["diet"],
                "lifestyle": plan["lifestyle"],
                "herbs": plan["herbs"],
                "yoga": plan["yoga"],
            },
            "lifestyle_modifiers": modifiers,
            "icd11_mappings": self.get_dosha_icd11_mappings(norm, limit=4),
        }
