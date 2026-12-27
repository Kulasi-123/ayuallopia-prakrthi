import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_ROLES = new Set([
  "Everyday visitor",
  "Ayurvedic doctor",
  "Student or researcher",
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
      { error: "Too many messages sent. Please wait a few minutes and try again." },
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
    typeof record.role === "string" ? record.role : "Everyday visitor"
  );
  const role = ALLOWED_ROLES.has(rawRole) ? rawRole : "Everyday visitor";
  const message = (typeof record.message === "string" ? record.message : "")
    .replace(/\r\n/g, "\n")
    .trim();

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

  if (message.length < 5 || message.length > 2000) {
    return NextResponse.json(
      { error: "Please write a short message (at least 5 characters)." },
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
          "Email delivery is not configured yet. Add GMAIL_SMTP_USER and GMAIL_SMTP_APP_PASSWORD in Vercel environment variables.",
      },
      { status: 503 }
    );
  }

  const now = new Date();
  const referenceId = `FB-${now.getUTCFullYear()}-${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;
  const formattedDate = now.toUTCString();

  const shouldCopySender =
    notifyEmail.toLowerCase() !== email.toLowerCase();

  const textBody = [
    "AyuAllopia Prakrthi — New Feedback Message",
    "==========================================",
    "",
    `Reference: ${referenceId}`,
    `From: ${fullName} <${email}>`,
    `Role: ${role}`,
    `Sent: ${formattedDate}`,
    "",
    "Message:",
    message,
    "",
    `Site: ${siteUrl}`,
  ].join("\n");

  const safeName = escapeHtml(fullName);
  const safeEmail = escapeHtml(email);
  const safeRole = escapeHtml(role);
  const safeRef = escapeHtml(referenceId);
  const safeDate = escapeHtml(formattedDate);
  const safeMessageHtml = escapeHtml(message).replace(/\n/g, "<br />");
  const safeUrl = escapeHtml(siteUrl);

  const htmlBody = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background-color:#0b0b0b;color:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background-color:#181818;border:1px solid #313131;border-radius:16px;overflow:hidden;">
      <tr>
        <td style="padding:24px 24px 16px 24px;background-color:#131209;border-bottom:1px solid #313131;">
          <p style="margin:0 0 6px 0;font-size:12px;letter-spacing:0.06em;text-transform:uppercase;color:#D4A359;font-weight:600;">AyuAllopia Prakrthi</p>
          <h1 style="margin:0;font-size:22px;line-height:28px;color:#ffffff;font-weight:600;">Feedback &amp; Inquiry</h1>
          <p style="margin:8px 0 0 0;font-size:13px;color:#A3A3A3;">Reference ${safeRef} &middot; ${safeDate}</p>
        </td>
      </tr>
      <tr>
        <td style="padding:24px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#1F1F1F;border:1px solid #313131;border-radius:12px;margin-bottom:20px;">
            <tr>
              <td style="padding:16px;">
                <p style="margin:0 0 8px 0;font-size:13px;color:#A3A3A3;">Name: <strong style="color:#ffffff;">${safeName}</strong></p>
                <p style="margin:0 0 8px 0;font-size:13px;color:#A3A3A3;">Email: <strong style="color:#ffffff;">${safeEmail}</strong></p>
                <p style="margin:0;font-size:13px;color:#A3A3A3;">Role: <strong style="color:#D4A359;">${safeRole}</strong></p>
              </td>
            </tr>
          </table>

          <p style="margin:0 0 10px 0;font-size:12px;font-weight:600;color:#D4A359;text-transform:uppercase;letter-spacing:0.05em;">Message</p>
          <div style="padding:16px;background-color:#131209;border:1px solid #313131;border-radius:12px;margin-bottom:22px;font-size:14px;line-height:22px;color:#E5E5E5;">
            ${safeMessageHtml}
          </div>

          <p style="margin:0;font-size:12px;line-height:18px;color:#A3A3A3;">
            Sent from <a href="${safeUrl}" style="color:#D4A359;text-decoration:none;">${safeUrl}</a>. Reply directly to this email to respond to ${safeName}.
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
      to: notifyEmail,
      ...(shouldCopySender ? { cc: email } : {}),
      replyTo: email,
      subject: `AyuAllopia Feedback from ${fullName} (${role})`,
      text: textBody,
      html: htmlBody,
    });

    return NextResponse.json(
      { ok: true, referenceId, recipient: email },
      { status: 200 }
    );
  } catch (err) {
    console.error("Failed to send feedback email:", err);
    return NextResponse.json(
      {
        error:
          "Message could not be sent right now. Please try again in a moment.",
      },
      { status: 502 }
    );
  }
}
