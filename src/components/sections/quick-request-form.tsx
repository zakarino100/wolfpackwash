"use client";

import { useState } from "react";
import type { QuoteRequest } from "@/lib/forms/quote";
import { serviceOptions } from "@/lib/site/lead-form-options";

/**
 * Short request form for any page. Opens with "How can we help?" and the same
 * service list as the home page picker, then asks only name, phone and address.
 * Sends to /api/quote like the other site forms.
 */

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

const MARKETING_LABEL =
  "Text me first dibs on open slots and seasonal deals. Optional. Not required to get your quote. Automated marketing texts, msg & data rates may apply, reply STOP anytime.";

function readStoredUtms(): Record<string, string> {
  try {
    return JSON.parse(sessionStorage.getItem("wpw_utms") || "{}") as Record<string, string>;
  } catch {
    return {};
  }
}

function sessionId(): string {
  const key = "wpw_sid";
  let sid = sessionStorage.getItem(key);
  if (!sid) {
    sid = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now());
    sessionStorage.setItem(key, sid);
  }
  return sid;
}

const inputClass =
  "w-full rounded-xl border border-[var(--hairline)] bg-[var(--surface-1)] px-4 py-3 text-sm text-[var(--ink-strong)] placeholder:text-[var(--ink-faint)] focus:border-[#C81920] focus:outline-none focus:ring-2 focus:ring-[#C81920]/25";

type QuickRequestFormProps = {
  /** Service picked when the form loads; must be one of serviceOptions to preselect. */
  service?: string;
  id?: string;
  className?: string;
  /** Drop the card border and padding when the form sits inside another card. */
  bare?: boolean;
};

export function QuickRequestForm({ service = "", id, className = "", bare = false }: QuickRequestFormProps) {
  const chrome = bare ? "" : "rounded-[1.75rem] border border-[var(--hairline)] bg-[var(--card)] p-6 themed-card sm:p-7";
  const initial = (serviceOptions as readonly string[]).includes(service) ? service : "";
  const [picked, setPicked] = useState(initial);
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const fullName = String(data.get("name") || "").trim();
    const [firstName, ...rest] = fullName.split(/\s+/);
    const marketing = data.get("marketingOptIn") === "on";
    const utms = readStoredUtms();

    const payload: QuoteRequest = {
      firstName: firstName || "",
      lastName: rest.join(" "),
      address: String(data.get("address") || ""),
      phone: String(data.get("phone") || ""),
      services: [picked],
      notes: `Marketing texts opt-in: ${marketing ? "yes" : "no"}`,
      marketingOptIn: marketing,
      source: "wolf_pack_wash_quick_form",
      pagePath: window.location.pathname,
      landingPage: sessionStorage.getItem("wpw_landing") || window.location.pathname,
      referrer: document.referrer,
      sessionId: sessionId(),
      utmSource: utms["utm_source"] || undefined,
      utmMedium: utms["utm_medium"] || undefined,
      utmCampaign: utms["utm_campaign"] || undefined,
      utmContent: utms["utm_content"] || undefined,
      utmTerm: utms["utm_term"] || undefined,
    };

    setStatus("sending");
    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("bad status");
      window.fbq?.("track", "Lead", { content_name: picked });
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div
        id={id}
        role="status"
        className={`rounded-[1.75rem] border border-[var(--hairline)] bg-[var(--card)] p-7 text-left text-[var(--ink)] themed-card ${className}`}
      >
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#C81920]">Request received</p>
        <p className="mt-3 text-lg font-semibold text-[var(--ink-strong)]">
          Thanks! We&apos;ll text you the same day with your quote and the next open date.
        </p>
      </div>
    );
  }

  return (
    <form
      id={id}
      onSubmit={onSubmit}
      className={`w-full space-y-3 text-left text-[var(--ink)] ${chrome} ${className}`}
    >
      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.24em] text-[#C81920]">How can we help?</span>
        <select
          name="service"
          required
          value={picked}
          onChange={(e) => setPicked(e.target.value)}
          className={inputClass}
        >
          <option value="" disabled>
            Choose a service
          </option>
          {serviceOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="sr-only">Name</span>
        <input name="name" required autoComplete="name" placeholder="Name" className={inputClass} />
      </label>
      <label className="block">
        <span className="sr-only">Mobile phone</span>
        <input name="phone" type="tel" required autoComplete="tel" placeholder="Mobile phone" className={inputClass} />
      </label>
      <label className="block">
        <span className="sr-only">Home address</span>
        <input name="address" required autoComplete="street-address" placeholder="Home address" className={inputClass} />
      </label>
      <label className="flex items-start gap-3 text-xs leading-5 text-[var(--ink-muted)]">
        <input name="marketingOptIn" type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-[#C81920]" />
        <span>{MARKETING_LABEL}</span>
      </label>
      <button
        type="submit"
        disabled={status === "sending"}
        className="inline-flex w-full items-center justify-center rounded-2xl bg-[#C81920] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_16px_40px_rgba(200,25,32,0.30)] transition hover:bg-[#a8141a] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === "sending" ? "Sending..." : "Get my free quote"}
      </button>
      {status === "error" && (
        <p className="text-center text-xs text-[#C81920]" role="alert">
          We couldn&apos;t send your request. Please try again, or call us at{" "}
          <a href="tel:+19846007038" className="font-semibold underline">(984) 600-7038</a>.
        </p>
      )}
      <p className="text-center text-[11px] leading-5 text-[var(--ink-faint)]">
        By submitting, you agree to get texts and calls about this request. Reply STOP anytime.
      </p>
    </form>
  );
}
