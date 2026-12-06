import { timingSafeEqual } from "node:crypto";

/** Constant-time password check for Jessica's private pages. */
export function passwordMatches(given: string, expected: string): boolean {
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
