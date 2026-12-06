// Bridge to the outreach Google Sheet's Apps Script (runs as ken@massimilaw.com).
// The sheet holds the partner lawyers and logs referrals in both directions,
// so the monthly numbers come from one place.

export type SheetResult = { ok: boolean; [key: string]: unknown };

export function sheetConfigured(): boolean {
  return Boolean(process.env.APPS_SCRIPT_URL && process.env.APPS_SCRIPT_SECRET);
}

export async function callSheet(action: string, data: Record<string, unknown>): Promise<SheetResult> {
  const url = process.env.APPS_SCRIPT_URL;
  const secret = process.env.APPS_SCRIPT_SECRET;
  if (!url || !secret) return { ok: false, error: "not_configured" };
  try {
    // Apps Script answers a POST with a redirect; following it returns the JSON.
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ secret, action, data }),
      redirect: "follow",
      signal: AbortSignal.timeout(20000),
    });
    const json = (await res.json().catch(() => null)) as SheetResult | null;
    if (!res.ok || !json) {
      console.error("Sheet call failed", action, res.status);
      return { ok: false, error: "bad_response" };
    }
    return json;
  } catch (error) {
    console.error("Sheet call failed", action, error instanceof Error ? error.name : "error");
    return { ok: false, error: "unreachable" };
  }
}
