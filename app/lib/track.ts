type Gtag = (...args: unknown[]) => void;

/** Sends an event to Google Analytics when it is loaded; does nothing otherwise. */
export function track(event: string, params: Record<string, string> = {}) {
  if (typeof window === "undefined") return;
  const gtag = (window as unknown as { gtag?: Gtag }).gtag;
  gtag?.("event", event, params);
}
