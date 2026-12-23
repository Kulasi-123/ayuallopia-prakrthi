import { ImageResponse } from "next/og";

export const alt = "AyuAllopia Prakrthi — AI Ayurvedic Constitutional Clinical Decision-Support";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 68px",
          background: "linear-gradient(135deg, #FAF7F2 0%, #F2ECE1 60%, #EFE5D4 100%)",
          color: "#143A2E",
          fontFamily: "Georgia, serif",
          position: "relative",
        }}
      >
        {/* Top Brand Lockup */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "52px",
                height: "52px",
                borderRadius: "14px",
                background: "#143A2E",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#C58B2A",
                fontSize: "26px",
                fontWeight: 700,
              }}
            >
              △
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "28px", fontWeight: 700, color: "#143A2E" }}>
                AyuAllopia Prakrthi AI
              </span>
              <span style={{ fontSize: "15px", color: "#5A6660", fontFamily: "sans-serif" }}>
                Ayurvedic Constitutional &amp; Vikriti Clinical Decision-Support
              </span>
            </div>
          </div>

          <div
            style={{
              padding: "8px 18px",
              borderRadius: "999px",
              background: "#143A2E",
              color: "#FAF7F2",
              fontSize: "14px",
              fontFamily: "sans-serif",
              fontWeight: 600,
            }}
          >
            6-Class Pure &amp; Dual-Dosha ML
          </div>
        </div>

        {/* Center Headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "960px" }}>
          <div style={{ fontSize: "64px", fontWeight: 700, lineHeight: 1.08, color: "#143A2E" }}>
            Precision Prakriti &amp; Vikriti Analysis for Clinical Ayurveda
          </div>
          <div style={{ fontSize: "22px", lineHeight: 1.45, color: "#43534C", fontFamily: "sans-serif" }}>
            Calibrated 5-Seed Dual-Dosha Neural Ensemble · Marginal SHAP Explainable AI ·
            SLAMC &amp; WHO ICD-11 Integrative RAG · Zero-PII Longitudinal Vikriti Tracker
          </div>
        </div>

        {/* Bottom Stats Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: "24px",
            borderTop: "2px solid rgba(20, 58, 46, 0.14)",
            fontFamily: "sans-serif",
          }}
        >
          <div style={{ display: "flex", gap: "44px" }}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "28px", fontWeight: 700, color: "#143A2E" }}>80.0% / 99.5%</span>
              <span style={{ fontSize: "13px", color: "#5A6660" }}>Unseen Group CV / Std 5-Fold CV</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "28px", fontWeight: 700, color: "#B57B1E" }}>0.959 AUROC</span>
              <span style={{ fontSize: "13px", color: "#5A6660" }}>Calibrated Probabilities (0.064 ECE)</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "28px", fontWeight: 700, color: "#1E7A5F" }}>29 Traits</span>
              <span style={{ fontSize: "13px", color: "#5A6660" }}>Core 20 ML + 9 RAG Lifestyle Modifiers</span>
            </div>
          </div>

          <div style={{ fontSize: "16px", fontWeight: 600, color: "#8E6114" }}>
            ayuallopia-prakrthi.vercel.app
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
