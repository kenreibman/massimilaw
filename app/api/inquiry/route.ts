import { NextResponse } from "next/server";
import { getPracticeArea } from "../../data/practiceAreas";
import { escapeHtml, sendEmail } from "../../lib/email";

const PHONE = "(646) 241-9800";

function field(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function fail(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return fail("Something went wrong. Please try again.", 400);
  }

  // Hidden field that people never see; bots tend to fill it in.
  if (field(body.company, 200)) return NextResponse.json({ ok: true });

  const name = field(body.name, 120);
  const phone = field(body.phone, 40);
  const email = field(body.email, 200);
  const message = field(body.message, 5000);
  const source = field(body.source, 80) || "Not answered";
  const topic = field(body.topic, 80) || "Not answered";
  const issue = field(body.issue, 120);
  const when = field(body.when, 60) || "Not answered";
  const submittedPath = field(body.submittedPath, 160);
  const practiceSlug = submittedPath.match(/^\/practice\/([a-z0-9-]+)\/?$/)?.[1];
  const practiceArea = practiceSlug ? getPracticeArea(practiceSlug) : undefined;
  const submittedFrom = practiceArea?.title || (submittedPath === "/" ? "Homepage" : submittedPath) || "Unknown page";
  const practiceDetails = field(body.practiceDetails, 500);

  if (!name || (!phone && !email) || !message) {
    return fail("Please add your name, a phone number or email, and a short description.", 400);
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return fail("Please check your email address.", 400);
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.INQUIRY_TO;
  const from = process.env.INQUIRY_FROM;
  if (!apiKey || !to || !from) {
    console.error("Inquiry form is not configured (RESEND_API_KEY, INQUIRY_TO, INQUIRY_FROM)");
    return fail(`The form is temporarily unavailable. Please call ${PHONE}.`, 503);
  }

  const rows: [string, string][] = [
    ["Submitted from", submittedFrom],
    ["Name", name],
    ["Phone", phone || "-"],
    ["Email", email || "-"],
    ["About", issue && topic !== "Not answered" ? `${topic}: ${issue}` : issue || topic],
    ...(practiceDetails ? [["Additional details", practiceDetails] as [string, string]] : []),
    ["When", when],
    ["How they heard about you", source],
    ["What happened", message],
  ];
  const html = `<h2>New case inquiry from massimilaw.com</h2><table cellpadding="6" style="border-collapse:collapse">${rows
    .map(
      ([label, value]) =>
        `<tr><td style="vertical-align:top;color:#555"><b>${label}</b></td><td style="white-space:pre-wrap">${escapeHtml(value)}</td></tr>`,
    )
    .join("")}</table>`;
  const text = rows.map(([label, value]) => `${label}: ${value}`).join("\n");
  const subjectDetail = issue || field(body.topic, 80);
  const subject = ["New case inquiry", submittedFrom, subjectDetail].filter(Boolean).join(" | ");

  const notified = await sendEmail(apiKey, {
    from,
    to: [to],
    subject,
    html,
    text,
    ...(email ? { reply_to: email } : {}),
  });
  if (!notified) {
    return fail(`We couldn't send your message. Please call ${PHONE}.`, 502);
  }

  if (email) {
    // Generic on purpose: it never repeats what was submitted.
    await sendEmail(apiKey, {
      from,
      to: [email],
      reply_to: to,
      subject: "We received your message - Massimi Law PLLC",
      text: `Thank you for reaching out to Massimi Law PLLC. We received your message and will get back to you within 1 business day.\n\nIf your matter is urgent, please call ${PHONE}.\n\nMassimi Law PLLC`,
    });
  }

  return NextResponse.json({ ok: true });
}
