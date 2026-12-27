import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_ROLES = new Set([
  "Ayurvedic doctor",
  "Student or researcher",
  "General visitor",
]);

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;

const requestLog = new Map<string, number[]>();

function isRateLimited(clientKey: string): boolean {
  const now = Date.now();
  const timestamps = (requestLog.get(clientKey) ?? []).filter(
    (ts) => now - ts < RATE_WINDOW_MS
  );
  if (timestamps.length >= RATE_LIMIT_MAX) {
    requestLog.set(clientKey, timestamps);
    return true;
  }
  timestamps.push(now);
  requestLog.set(clientKey, timestamps);
  return false;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function stripHeaderBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  const forwardedFor = req.headers.get("x-forwarded-for");
  const clientIp = forwardedFor ? forwardedFor.split(",")[0].trim() : "local";

  if (isRateLimited(clientIp)) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a few minutes before sending another note." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const record = (body ?? {}) as Record<string, unknown>;
  const fullName = stripHeaderBreaks(
    typeof record.fullName === "string" ? record.fullName : ""
  );
  const email = stripHeaderBreaks(
    typeof record.email === "string" ? record.email : ""
  );
  const rawRole = stripHeaderBreaks(
    typeof record.role === "string" ? record.role : "Ayurvedic doctor"
  );
  const role = ALLOWED_ROLES.has(rawRole) ? rawRole : "General visitor";

  if (fullName.length < 2 || fullName.length > 120) {
    return NextResponse.json(
      { error: "Please enter your full name." },
      { status: 400 }
    );
  }

  if (!email || email.length > 200 || !EMAIL_PATTERN.test(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  const smtpUser = process.env.GMAIL_SMTP_USER?.trim();
  const smtpPass = process.env.GMAIL_SMTP_APP_PASSWORD?.replace(/\s+/g, "").trim();
  const notifyEmail =
    process.env.REVIEW_NOTIFY_EMAIL?.trim() || smtpUser || "kulasibandara@gmail.com";
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://ayuallopia-prakrthi.vercel.app"
  ).replace(/\/+$/, "");

  if (!smtpUser || !smtpPass) {
    return NextResponse.json(
      {
        error:
          "Email delivery is not configured yet. Add GMAIL_SMTP_USER and GMAIL_SMTP_APP_PASSWORD in your environment variables.",
      },
      { status: 503 }
    );
  }

  const now = new Date();
  const referenceId = `AYU-${now.getUTCFullYear()}-${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;
  const formattedDate = now.toUTCString();

  const shouldCopyOwner =
    notifyEmail.toLowerCase() !== email.toLowerCase();

  const textBody = [
    "AyuAllopia Prakrthi — Project Review Note",
    "=========================================",
    "",
    `Reference ID: ${referenceId}`,
    `Prepared for: ${fullName}`,
    `Email: ${email}`,
    `Role: ${role}`,
    `Generated: ${formattedDate}`,
    "",
    "Verified Research Highlights",
    "- 80.0% accuracy on brand new unseen patient profiles",
    "- 99.5% overall consistency score across standard checks",
    "- 75.0% detection accuracy on rare mixed body types (Pitta Kapha & Vata Kapha)",
    "- Audited across 1,200 clinical records (BSc Hons Computer Science, 6COSC023W)",
    "",
    "Quick Links",
    `- Live Landing Page: ${siteUrl}`,
    `- Start Free Assessment: ${siteUrl}/app?view=assess`,
    `- Accuracy Lab: ${siteUrl}/app?view=lab`,
    `- Care Guide Search: ${siteUrl}/app?view=rag`,
    "",
    "Note: AyuAllopia is a clinical decision support and educational guide. It does not replace a licensed Ayurvedic physician.",
  ].join("\n");

  const safeName = escapeHtml(fullName);
  const safeEmail = escapeHtml(email);
  const safeRole = escapeHtml(role);
  const safeRef = escapeHtml(referenceId);
  const safeDate = escapeHtml(formattedDate);
  const safeUrl = escapeHtml(siteUrl);

  const htmlBody = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background-color:#0b0b0b;color:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background-color:#181818;border:1px solid #313131;border-radius:16px;overflow:hidden;">
      <tr>
        <td style="padding:24px 24px 16px 24px;background-color:#131209;border-bottom:1px solid #313131;">
          <p style="margin:0 0 6px 0;font-size:12px;letter-spacing:0.06em;text-transform:uppercase;color:#D4A359;font-weight:600;">AyuAllopia Prakrthi</p>
          <h1 style="margin:0;font-size:22px;line-height:28px;color:#ffffff;font-weight:600;">Project Review Note</h1>
          <p style="margin:8px 0 0 0;font-size:13px;color:#A3A3A3;">Reference ${safeRef} &middot; ${safeDate}</p>
        </td>
      </tr>
      <tr>
        <td style="padding:24px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#1F1F1F;border:1px solid #313131;border-radius:12px;margin-bottom:20px;">
            <tr>
              <td style="padding:16px;">
                <p style="margin:0 0 8px 0;font-size:13px;color:#A3A3A3;">Prepared for: <strong style="color:#ffffff;">${safeName}</strong></p>
                <p style="margin:0 0 8px 0;font-size:13px;color:#A3A3A3;">Email: <strong style="color:#ffffff;">${safeEmail}</strong></p>
                <p style="margin:0;font-size:13px;color:#A3A3A3;">Role: <strong style="color:#D4A359;">${safeRole}</strong></p>
              </td>
            </tr>
          </table>

          <p style="margin:0 0 10px 0;font-size:13px;font-weight:600;color:#D4A359;text-transform:uppercase;letter-spacing:0.04em;">Tested Accuracy Highlights</p>
          <ul style="margin:0 0 22px 0;padding-left:18px;font-size:14px;line-height:22px;color:#D4D4D4;">
            <li><strong>80.0%</strong> accuracy on brand new unseen patient profiles</li>
            <li><strong>99.5%</strong> consistency score across standard checks</li>
            <li><strong>75.0%</strong> detection rate on rare mixed body types</li>
            <li>Audited across <strong>1,200 records</strong> (BSc Hons Computer Science, 6COSC023W)</li>
          </ul>

          <table role="presentation" cellspacing="0" cellpadding="0" style="margin-bottom:20px;">
            <tr>
              <td style="padding-right:10px;">
                <a href="${safeUrl}/app?view=assess" style="display:inline-block;padding:10px 16px;background-color:#ffffff;color:#000000;text-decoration:none;font-size:14px;font-weight:600;border-radius:8px;">Start free assessment</a>
              </td>
              <td>
                <a href="${safeUrl}/app?view=lab" style="display:inline-block;padding:10px 16px;background-color:#272727;color:#ffffff;border:1px solid #313131;text-decoration:none;font-size:14px;font-weight:600;border-radius:8px;">Open accuracy lab</a>
              </td>
            </tr>
          </table>

          <p style="margin:0;font-size:12px;line-height:18px;color:#A3A3A3;">
            AyuAllopia is an educational and clinical decision support guide. It does not replace a licensed Ayurvedic physician.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  try {
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from: `AyuAllopia Prakrthi <${smtpUser}>`,
      to: email,
      ...(shouldCopyOwner ? { cc: notifyEmail } : {}),
      replyTo: email,
      subject: `AyuAllopia Prakrthi Review Note (${referenceId})`,
      text: textBody,
      html: htmlBody,
    });

    return NextResponse.json(
      { ok: true, referenceId, recipient: email },
      { status: 200 }
    );
  } catch (err) {
    console.error("Failed to send review note email:", err);
    return NextResponse.json(
      {
        error:
          "Email could not be sent right now. Please verify the Gmail App Password configuration and try again.",
      },
      { status: 502 }
    );
  }
}
