"use client";

import { useState } from "react";
import type { QuoteRequest } from "@/lib/forms/quote";

type ServiceRequestFormProps = {
  service: string;
  ctaLabel: string;
  thankYou: string;
  timingOptions: string[];
  extraField: { label: string; name: string; options: string[] };
  id?: string;
};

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

export function ServiceRequestForm({ service, ctaLabel, thankYou, timingOptions, extraField, id }: ServiceRequestFormProps) {
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [timing, setTiming] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const fullName = String(data.get("name") || "").trim();
    const [firstName, ...rest] = fullName.split(/\s+/);
    const extra = String(data.get(extraField.name) || "");
    const marketing = data.get("marketingOptIn") === "on";
    const utms = readStoredUtms();

    const notes = [
      timing && `Walkthrough timing: ${timing}`,
      extra && `${extraField.label}: ${extra}`,
      `Marketing texts opt-in: ${marketing ? "yes" : "no"}`,
    ]
      .filter(Boolean)
      .join(" | ");

    const payload: QuoteRequest = {
      firstName: firstName || "",
      lastName: rest.join(" "),
      address: String(data.get("address") || ""),
      phone: String(data.get("phone") || ""),
      services: [service],
      notes,
      timing: timing || undefined,
      details: extra ? { [extraField.label]: extra } : undefined,
      marketingOptIn: marketing,
      source: "wolf_pack_wash_service_page",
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
      window.fbq?.("track", "Lead", { content_name: service });
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div id={id} className="rounded-[1.75rem] border border-[var(--hairline)] bg-[var(--card)] p-7 text-[var(--ink)] shadow-[0_28px_80px_rgba(11,18,32,0.18)] themed-card" role="status">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#C81920]">Request received</p>
        <p className="mt-3 text-lg font-semibold text-[var(--ink-strong)]">{thankYou}</p>
      </div>
    );
  }

  return (
    <form
      id={id}
      onSubmit={onSubmit}
      className="space-y-4 rounded-[1.75rem] border border-[var(--hairline)] bg-[var(--card)] p-6 text-[var(--ink)] shadow-[0_28px_80px_rgba(11,18,32,0.18)] themed-card sm:p-7"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#C81920]">Free {service.toLowerCase()} request</p>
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
      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold text-[var(--ink-muted)]">{extraField.label}</span>
        <select name={extraField.name} required defaultValue="" className={inputClass}>
          <option value="" disabled>
            Choose one
          </option>
          {extraField.options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
      <fieldset>
        <legend className="mb-1.5 text-xs font-semibold text-[var(--ink-muted)]">Best time for the walkthrough</legend>
        <div className="grid grid-cols-3 gap-2">
          {timingOptions.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={timing === option}
              onClick={() => setTiming(option)}
              className={`rounded-xl border px-2 py-2.5 text-xs font-semibold transition ${
                timing === option
                  ? "border-[#C81920] bg-[#C81920] text-white"
                  : "border-[var(--hairline)] bg-[var(--surface-1)] text-[var(--ink)] hover:border-[#C81920]/50"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="flex items-start gap-3 text-xs leading-5 text-[var(--ink-muted)]">
        <input name="marketingOptIn" type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-[#C81920]" />
        <span>{MARKETING_LABEL}</span>
      </label>
      <button
        type="submit"
        disabled={status === "sending" || !timing}
        className="inline-flex w-full items-center justify-center rounded-2xl bg-[#C81920] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_16px_40px_rgba(200,25,32,0.30)] transition hover:bg-[#a8141a] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === "sending" ? "Sending..." : ctaLabel}
      </button>
      {!timing && <p className="text-center text-xs text-[var(--ink-faint)]">Pick a walkthrough time to continue.</p>}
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
