import { NextResponse } from "next/server";
import { passwordMatches } from "../../lib/auth";
import { escapeHtml, sendEmail } from "../../lib/email";
import { REVIEW_EMAIL_SUBJECT, REVIEW_URL, reviewEmailText } from "../../lib/reviewMessages";

const MAX_PER_REQUEST = 50;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function fail(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

/**
 * Emails a review request to each client listed. Nothing is stored or logged
 * apart from failure status codes.
 */
export async function POST(request: Request) {
  const expected = process.env.REVIEW_PAGE_PASSWORD;
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.REVIEW_FROM;
  const replyTo = process.env.REVIEW_REPLY_TO;
  if (!expected || !apiKey || !from || !replyTo || !REVIEW_URL) {
    return fail("Review emails aren't set up yet.", 503);
  }

  let body: { password?: unknown; clients?: unknown };
  try {
    body = await request.json();
  } catch {
    return fail("Something went wrong. Please try again.", 400);
  }

  const password = typeof body.password === "string" ? body.password : "";
  if (!passwordMatches(password, expected)) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return fail("Wrong password.", 401);
  }

  if (!Array.isArray(body.clients) || body.clients.length === 0) {
    return fail("Add at least one client with an email address.", 400);
  }
  if (body.clients.length > MAX_PER_REQUEST) {
    return fail(`Send at most ${MAX_PER_REQUEST} at a time.`, 400);
  }

  const clients = (body.clients as Record<string, unknown>[])
    .map((c) => ({
      name: typeof c?.name === "string" ? c.name.trim().slice(0, 120) : "",
      email: typeof c?.email === "string" ? c.email.trim().slice(0, 200) : "",
    }))
    .filter((c) => EMAIL_RE.test(c.email));

  const results: { email: string; sent: boolean }[] = [];
  for (const client of clients) {
    const text = reviewEmailText(client.name, REVIEW_URL);
    const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#111;white-space:pre-wrap">${escapeHtml(
      text,
    ).replace(escapeHtml(REVIEW_URL), `<a href="${escapeHtml(REVIEW_URL)}">Leave a Google review</a>`)}</div>`;
    const sent = await sendEmail(apiKey, {
      from,
      to: [client.email],
      reply_to: replyTo,
      subject: REVIEW_EMAIL_SUBJECT,
      text,
      html,
      // Lets Gmail and others show "Unsubscribe" instead of people reaching for "Report spam",
      // which is what actually hurts the domain. A reply with that subject comes to Jessica.
      headers: { "List-Unsubscribe": `<mailto:${replyTo}?subject=Unsubscribe>` },
    });
    results.push({ email: client.email, sent });
    // Stay under Resend's per-second sending limit.
    await new Promise((resolve) => setTimeout(resolve, 600));
  }

  return NextResponse.json({ results });
}
