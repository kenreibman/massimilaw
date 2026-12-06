import { NextResponse } from "next/server";
import { passwordMatches } from "../../lib/auth";
import { CASE_TYPES } from "../../lib/caseTypes";
import { callSheet, sheetConfigured } from "../../lib/sheet";

function field(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function fail(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

/**
 * Jessica passes a caller she can't help to a partner lawyer. The sheet picks
 * the partner for that kind of case, emails them from ken@, logs it, and
 * returns who it went to so she can tell the caller.
 */
export async function POST(request: Request) {
  const expected = process.env.REVIEW_PAGE_PASSWORD;
  if (!expected || !sheetConfigured()) return fail("This page isn't set up yet.", 503);

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return fail("Something went wrong. Please try again.", 400);
  }

  if (!passwordMatches(field(body.password, 200), expected)) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return fail("Wrong password.", 401);
  }

  const caseType = field(body.caseType, 60);
  const callerName = field(body.callerName, 120);
  const callerPhone = field(body.callerPhone, 40);
  const note = field(body.note, 1000);

  if (!(CASE_TYPES as readonly string[]).includes(caseType)) return fail("Pick a kind of case.", 400);
  if (!callerName || !callerPhone) return fail("Add the caller's name and phone number.", 400);
  if (body.consent !== true) return fail("Check that the caller said it's OK to share their number.", 400);

  const result = await callSheet("pass_caller", { caseType, callerName, callerPhone, note });
  if (!result.ok) {
    if (result.error === "no_partner") {
      return fail(`No partner lawyer for "${caseType}" yet. Nothing was sent.`, 404);
    }
    return fail("Couldn't send it. Nothing went out; try again in a minute.", 502);
  }
  return NextResponse.json({ ok: true, partner: result.partner });
}
