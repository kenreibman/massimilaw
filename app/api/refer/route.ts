import { NextResponse } from "next/server";
import { escapeHtml, sendEmail } from "../../lib/email";
import { callSheet, sheetConfigured } from "../../lib/sheet";

const PHONE = "(646) 241-9800";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function field(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function fail(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

function firstName(name: string): string {
  return name.split(/\s+/)[0] ?? "";
}

/**
 * A lawyer sends Jessica a client. Jessica gets the details by email (replying
 * goes straight to the referring lawyer), the lawyer gets a confirmation, and
 * the referral is logged in the outreach sheet for the monthly numbers.
 */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return fail("Something went wrong. Please try again.", 400);
  }

  // Hidden field people never see; bots tend to fill it in.
  if (field(body.website, 200)) return NextResponse.json({ ok: true });

  const lawyerName = field(body.lawyerName, 120);
  const lawyerFirm = field(body.lawyerFirm, 160);
  const lawyerEmail = field(body.lawyerEmail, 200);
  const lawyerPhone = field(body.lawyerPhone, 40);
  const clientName = field(body.clientName, 120);
  const clientPhone = field(body.clientPhone, 40);
  const clientEmail = field(body.clientEmail, 200);
  const note = field(body.note, 2000);
  const consent = body.consent === true;

  if (!lawyerName || !lawyerEmail || !clientName || (!clientPhone && !clientEmail)) {
    return fail("Please add your name and email, and your client's name and a phone number or email.", 400);
  }
  if (!EMAIL_RE.test(lawyerEmail) || (clientEmail && !EMAIL_RE.test(clientEmail))) {
    return fail("Please check the email addresses.", 400);
  }
  if (!consent) {
    return fail("Please confirm your client knows Jessica will contact them.", 400);
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.INQUIRY_TO;
  const from = process.env.INQUIRY_FROM;
  if (!apiKey || !to || !from) {
    return fail(`This page is temporarily unavailable. Please call Jessica at ${PHONE}.`, 503);
  }

  const lawyerLine = [lawyerName, lawyerFirm].filter(Boolean).join(", ");
  const lines = (...items: string[]) => items.filter(Boolean).join("\n");
  const text = [
    `${lawyerLine} sent you a client.`,
    lines(
      `Client: ${clientName}`,
      clientPhone && `Phone: ${clientPhone}`,
      clientEmail && `Email: ${clientEmail}`,
      note && `What happened: ${note}`,
    ),
    lines(`Referring lawyer: ${lawyerLine}`, `Email: ${lawyerEmail}`, lawyerPhone && `Phone: ${lawyerPhone}`),
    `They were told you'd call the client within one business day. Replying to this email goes to ${firstName(lawyerName)}, so once you've spoken with the client (and they're OK with it), a one-line reply lets them know.`,
  ].join("\n\n");

  const notified = await sendEmail(apiKey, {
    from,
    to: [to],
    reply_to: lawyerEmail,
    subject: `Referral from ${lawyerName}: ${clientName}`,
    text,
    html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#111;white-space:pre-wrap">${escapeHtml(text)}</div>`,
  });
  if (!notified) {
    return fail(`Something went wrong. Please call Jessica at ${PHONE}.`, 502);
  }

  const confirmation = `Hi ${firstName(lawyerName)},

Thank you for sending ${firstName(clientName)} to Jessica. She'll call them within one business day and will let you know once they've connected.

If anything comes up in the meantime, you can reach her at ${PHONE}.

Massimi Law PLLC
Jessica Massimi, Esq. | ${PHONE} | massimilaw.com`;

  await sendEmail(apiKey, {
    from,
    to: [lawyerEmail],
    reply_to: to,
    subject: `Got it: ${clientName}`,
    text: confirmation,
  });

  if (sheetConfigured()) {
    // Counts only what the report needs; the client's details stay in Jessica's inbox.
    await callSheet("referral_in", { lawyerName, lawyerFirm, lawyerEmail });
  }

  return NextResponse.json({ ok: true });
}
