/**
 * Sends one email through Resend. Retries once if Resend says to slow down.
 * Returns false (and logs the status, never the content) on failure.
 */
export async function sendEmail(apiKey: string, payload: Record<string, unknown>): Promise<boolean> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) return true;
      console.error("Email send failed", res.status, await res.text());
      if (res.status !== 429) return false;
      await new Promise((resolve) => setTimeout(resolve, 1500));
    } catch (error) {
      console.error("Email send failed", error);
      return false;
    }
  }
  return false;
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
