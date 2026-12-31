/**
 * Ad and campaign tags kept for the visit, so a quote request can say which ad or
 * link brought the visitor in. Saved in sessionStorage under "wpw_utms" (the key the
 * forms and the /card page already use) and sent to Swell with each request.
 */
export const ATTRIBUTION_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "gclid",
  "fbclid",
] as const;

const STORE_KEY = "wpw_utms";
const LANDING_KEY = "wpw_landing";

/**
 * Read tags from the current address. When the address carries any, they replace
 * what was saved, so the newest ad click wins. Also remembers the first page of the
 * visit for `landingPage`.
 */
export function captureAttribution(): void {
  if (typeof window === "undefined") return;
  try {
    const params = new URLSearchParams(window.location.search);
    const found: Record<string, string> = {};
    for (const key of ATTRIBUTION_KEYS) {
      const value = params.get(key)?.trim();
      if (value) found[key] = value.slice(0, 200);
    }
    if (Object.keys(found).length) sessionStorage.setItem(STORE_KEY, JSON.stringify(found));
    if (!sessionStorage.getItem(LANDING_KEY)) sessionStorage.setItem(LANDING_KEY, window.location.pathname);
  } catch {
    // Storage can be blocked (private mode); the form still works without tags.
  }
}

/** Tags saved for this visit, ready to spread into a QuoteRequest. */
export function storedAttribution(): {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  utmTerm?: string;
  gclid?: string;
  fbclid?: string;
} {
  if (typeof window === "undefined") return {};
  let saved: Record<string, string> = {};
  try {
    saved = JSON.parse(sessionStorage.getItem(STORE_KEY) || "{}") as Record<string, string>;
  } catch {
    saved = {};
  }
  return {
    utmSource: saved["utm_source"] || undefined,
    utmMedium: saved["utm_medium"] || undefined,
    utmCampaign: saved["utm_campaign"] || undefined,
    utmContent: saved["utm_content"] || undefined,
    utmTerm: saved["utm_term"] || undefined,
    gclid: saved["gclid"] || undefined,
    fbclid: saved["fbclid"] || undefined,
  };
}
