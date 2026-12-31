import type { QuoteRequest } from "@/lib/forms/quote";

/**
 * Sends a website request to Swell's generic intake (POST /api/intake/:slug).
 *
 * Which Swell business the request belongs to comes from configuration, not code:
 *   SWELL_INTAKE_URL   base address of the Swell server, e.g. https://swell.example.com
 *   SWELL_TENANT_SLUG  the business's slug in Swell
 *   SWELL_SITE_ORIGIN  optional; this site's own address, sent as Origin so Swell's
 *                      per-business domain allowlist accepts the request. Defaults to
 *                      the visitor's Origin header.
 * With either of the first two missing, nothing is sent and the request is reported
 * as not configured. No secret is needed: Swell checks the business's opt-in,
 * its allowed domains and a per-visitor rate limit.
 */
export type SwellResult =
  | { configured: false }
  | { configured: true; ok: boolean; status?: number; leadId?: number; error?: string };

const TIMEOUT_MS = 8000;

function formName(source?: string): string {
  switch (source) {
    case "wolf_pack_wash_service_funnel":
      return "quote_window";
    case "wolf_pack_wash_quick_form":
      return "short_form";
    case "wolf_pack_wash_service_page":
      return "service_page_form";
    default:
      return source || "website_form";
  }
}

export function swellIntakeBody(payload: QuoteRequest) {
  const name = [payload.firstName, payload.lastName].filter(Boolean).join(" ").trim();
  const details: Record<string, string> = { ...(payload.details ?? {}) };
  if (payload.stories) details["Stories"] = payload.stories;
  if (payload.approxSqft) details["Approx sqft"] = payload.approxSqft;
  const recurring = payload.recurringServices ?? [];
  // Older forms send one frequency for the whole request instead of a per-service list.
  const singleFrequency = payload.frequency && payload.frequency !== "One-Time" && !recurring.length ? payload.frequency : null;
  if (singleFrequency && singleFrequency !== "Recurring") details["Frequency"] = singleFrequency;
  return {
    name,
    phone: payload.phone,
    email: payload.email || undefined,
    address: payload.address || undefined,
    service: payload.services?.[0],
    services: payload.services ?? [],
    recurring_services: recurring,
    schedule: recurring.length || singleFrequency ? "recurring" : payload.frequency === "One-Time" ? "one-time" : undefined,
    timing: payload.timing || undefined,
    details,
    marketing_opt_in: typeof payload.marketingOptIn === "boolean" ? payload.marketingOptIn : undefined,
    // Only the visitor's own words. The forms also pack stories, timing and the
    // opt-in into `notes` for the older destinations; those already travel as
    // their own fields here, so sending notes too would repeat them in Swell.
    message: payload.message || undefined,
    form: formName(payload.source),
    page_url: payload.pagePath,
    landing_page: payload.landingPage,
    referrer: payload.referrer || undefined,
    utm_source: payload.utmSource,
    utm_medium: payload.utmMedium,
    utm_campaign: payload.utmCampaign,
    utm_content: payload.utmContent,
    utm_term: payload.utmTerm,
    gclid: payload.gclid || undefined,
    fbclid: payload.fbclid || undefined,
  };
}

export async function submitQuoteToSwell(
  payload: QuoteRequest,
  visitor: { ip?: string | null; origin?: string | null } = {},
): Promise<SwellResult> {
  const base = process.env.SWELL_INTAKE_URL?.trim().replace(/\/+$/, "");
  const slug = process.env.SWELL_TENANT_SLUG?.trim();
  if (!base || !slug) return { configured: false };

  const origin = process.env.SWELL_SITE_ORIGIN?.trim() || visitor.origin || undefined;
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (origin) headers["Origin"] = origin;
  // Swell rate-limits per visitor; pass the visitor's address so every request
  // from this server isn't counted as one visitor.
  if (visitor.ip) headers["X-Forwarded-For"] = visitor.ip;

  try {
    const res = await fetch(`${base}/api/intake/${encodeURIComponent(slug)}`, {
      method: "POST",
      headers,
      body: JSON.stringify(swellIntakeBody(payload)),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; leadId?: unknown; error?: string };
    // Swell's lead ids are Postgres bigints, which its database driver returns as strings,
    // so accept a positive whole number in either form.
    const raw = data.leadId;
    const leadId = typeof raw === "number" ? raw : typeof raw === "string" && /^[1-9]\d{0,15}$/.test(raw) ? Number(raw) : NaN;
    // Only a saved lead counts: Swell answers ok with a lead id once the row exists.
    const ok = res.ok && data.ok === true && Number.isSafeInteger(leadId) && leadId > 0;
    return { configured: true, ok, status: res.status, leadId: ok ? leadId : undefined, error: ok ? undefined : data.error };
  } catch (err) {
    return { configured: true, ok: false, error: err instanceof Error ? err.name : "request failed" };
  }
}
