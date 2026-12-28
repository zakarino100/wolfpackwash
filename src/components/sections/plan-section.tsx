import { QuoteCta } from "@/components/funnel/quote-cta";

const frequencies = ["Monthly", "Quarterly", "Twice a year", "Once a year"];

/** Home page block: any service can be recurring, chosen per service in the quote form. */
export function PlanSection() {
  return (
    <section className="bg-[var(--surface-0)] py-16 text-[var(--ink)] sm:py-20">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:px-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--accent)]">Recurring service</p>
          <h2 className="mt-3 text-3xl font-semibold text-[var(--ink-strong)] sm:text-4xl">Put any service on repeat.</h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--ink-muted)] sm:text-base">
            Stop rebooking every season. When you request a quote, choose recurring service, pick which services repeat and set how
            often for each one. A house wash once a year and gutters twice a year can live on one schedule.
          </p>
          <QuoteCta className="mt-6 inline-flex rounded-full bg-[#C81920] px-6 py-3 text-sm font-semibold text-white shadow-[0_16px_40px_rgba(200,25,32,0.30)] transition hover:bg-[#a8141a]">
            Start my quote
          </QuoteCta>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {frequencies.map((label) => (
            <div
              key={label}
              className="rounded-[1.5rem] border border-[var(--hairline)] bg-[var(--card)] px-5 py-6 text-center themed-card"
            >
              <p className="text-lg font-semibold text-[var(--ink-strong)]">{label}</p>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">set for each service</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
