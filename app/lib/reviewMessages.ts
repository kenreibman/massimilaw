// Review-request wording. Jessica approves any change to this text.
// The same request goes to every client; nothing here filters who gets asked.

export const REVIEW_URL = process.env.NEXT_PUBLIC_GOOGLE_REVIEW_URL ?? "";

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? "";
}

function greeting(name: string): string {
  const first = firstName(name);
  return first ? `Hi ${first},` : "Hi,";
}

export const REVIEW_EMAIL_SUBJECT = "A quick favor from Jessica Massimi";

export function reviewEmailText(name: string, url: string): string {
  return `${greeting(name)}

Thank you again for trusting me with your case. If you have a minute, would you share your experience in a Google review? It helps people in similar situations find the help they need.

${url}

Thank you,
Jessica Massimi
Massimi Law PLLC`;
}

export function reviewTextMessage(name: string, url: string): string {
  const first = firstName(name);
  return `Hi${first ? ` ${first}` : ""}, it's Jessica Massimi. Thank you again for trusting me with your case. If you have a minute, a Google review would mean a lot: ${url}`;
}
