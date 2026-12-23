# Theme & Design Tokens — AyuAllopia Prakrthi

## Part 1 — Compact Token Summary

- **Aesthetic Direction:** Modern Botanical Clinical Atelier (warm editorial parchment + deep Ayurvedic forest green + saffron gold + elemental Tridosha accents).
- **Colors:**
  - `--color-parchment`: `#FAF7F2` (canvas background)
  - `--color-alabaster`: `#F2ECE1` (secondary neutral surface)
  - `--color-sand`: `#E6DDD0` (warm border / hover surface)
  - `--color-forest`: `#143A2E` (primary brand & headings)
  - `--color-forest-deep`: `#0D2920` (hover / deep contrast)
  - `--color-forest-soft`: `#1F5745` (gradient partner)
  - `--color-saffron`: `#C58B2A` (warm turmeric gold accent)
  - `--color-saffron-soft`: `#F6EAD3` (soft gold badge fill)
  - `--color-ink`: `#1C2420` (body copy)
  - `--color-ink-muted`: `#5A6660` (secondary copy & metadata)
  - **Elemental Tridosha Tokens:**
    - `--color-vata`: `#4A689A` (Air & Space — celestial slate indigo)
    - `--color-pitta`: `#D1582A` (Fire & Water — warm terracotta flame)
    - `--color-kapha`: `#1E7A5F` (Earth & Water — botanical moss jade)
- **Typography:**
  - Display / Editorial Serif (`--font-serif`): `"Cormorant Garamond", "Palatino Linotype", Georgia, serif`
  - UI / Body Sans (`--font-sans`): `"Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif`
  - Metrics / Clinical Mono (`--font-mono`): `"JetBrains Mono", Consolas, ui-monospace, monospace`
- **Elevation & Radii:**
  - Cards: `rounded-2xl` (16px) and `rounded-3xl` (24px), pills `rounded-full`, inputs `rounded-xl` (12px).
  - Surfaces: `.atelier-card` (`rgba(255, 253, 249, 0.88)`, `1px solid rgba(20, 58, 46, 0.1)`, soft green-tinted shadow) and `.atelier-card-warm` (warm gradient with saffron border).

---

## Part 2 — Raw Source (`frontend/src/app/globals.css`)

```css
@import "tailwindcss";

@theme inline {
  --font-serif: "Cormorant Garamond", "Palatino Linotype", Georgia, serif;
  --font-sans: "Plus Jakarta Sans", "Segoe UI", system-ui, -apple-system, sans-serif;
  --font-mono: "JetBrains Mono", Consolas, ui-monospace, monospace;

  --color-parchment: #FAF7F2;
  --color-alabaster: #F2ECE1;
  --color-sand: #E6DDD0;
  --color-forest: #143A2E;
  --color-forest-deep: #0D2920;
  --color-forest-soft: #1F5745;
  --color-saffron: #C58B2A;
  --color-saffron-soft: #F6EAD3;
  --color-ink: #1C2420;
  --color-ink-muted: #5A6660;

  --color-vata: #4A689A;
  --color-pitta: #D1582A;
  --color-kapha: #1E7A5F;
}

body {
  background-color: #FAF7F2;
  background-image:
    radial-gradient(ellipse 80% 50% at 10% 0%, rgba(30, 122, 95, 0.06) 0%, transparent 60%),
    radial-gradient(ellipse 65% 45% at 92% 8%, rgba(197, 139, 42, 0.08) 0%, transparent 55%),
    radial-gradient(ellipse 55% 40% at 50% 100%, rgba(74, 104, 154, 0.05) 0%, transparent 60%);
  color: #1C2420;
  font-family: "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif;
  min-height: 100vh;
}

.atelier-card {
  background: rgba(255, 253, 249, 0.88);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(20, 58, 46, 0.1);
  box-shadow:
    0 1px 2px rgba(20, 58, 46, 0.04),
    0 12px 32px -12px rgba(20, 58, 46, 0.08);
}

.atelier-card-warm {
  background: linear-gradient(145deg, rgba(255, 253, 249, 0.95), rgba(246, 239, 227, 0.85));
  border: 1px solid rgba(197, 139, 42, 0.22);
  box-shadow: 0 12px 32px -12px rgba(197, 139, 42, 0.12);
}
```
