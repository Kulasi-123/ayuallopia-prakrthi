# Extractable Components — AyuAllopia Prakrthi

## Layout Components

### Header
- Source: `frontend/src/components/Header.tsx`
- Category: layout
- Description: Sticky botanical-clinical top navigation bar with AyuAllopia emblem, 5-view workspace pill nav, live FastAPI status, and Zero-PII badge.
- Extractable props: `activeView` (string, default: `"overview"`), `apiOnline` (boolean, default: `true`), `hasActiveReport` (boolean, default: `false`)
- Hardcoded: Brand emblem SVG, "AyuAllopia / Prakrthi AI" lockup, 5 nav item labels & Lucide icons, Zero-PII badge, Tailwind styling.

### DisclaimerBar
- Source: `frontend/src/components/DisclaimerBar.tsx`
- Category: layout
- Description: Responsible AI clinical boundary footer with SLAMC, PDPA 2022 / UK GDPR, and UN SDG 3 & 10 compliance pills.
- Extractable props: none
- Hardcoded: Clinical disclaimer text, ShieldCheck & Scale icons, compliance badges, Tailwind styling.

## Domain Visual Components

### TridoshaMandala
- Source: `frontend/src/components/TridoshaMandala.tsx`
- Category: basic
- Description: Botanical-geometric SVG ternary compass showing Vata/Pitta/Kapha elemental balance and dual-dosha focus marker.
- Extractable props: `vata` (number, default: `44.2`), `pitta` (number, default: `38.6`), `kapha` (number, default: `17.2`), `centerLabel` (string, default: `"Vata–Pitta Equilibrium"`)
- Hardcoded: Sacred geometry concentric rings, elemental vertex colors (`#4A689A`, `#D1582A`, `#1E7A5F`), saffron focus marker.
