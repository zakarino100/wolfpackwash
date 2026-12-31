import Link from "next/link";
import { Reveal } from "@/components/ui/reveal";
import { SERVICE_AREAS } from "@/lib/site/service-details";

/**
 * Building blocks for service pages. Each block has its own look so a page
 * doesn't read as one checklist after another.
 */

const eyebrow = "text-xs font-semibold uppercase tracking-[0.3em] text-[#C81920]";
const h2 = "mt-3 text-3xl font-semibold text-[var(--ink-strong)] sm:text-4xl";

/** Short intro paragraphs next to a photo. */
export function PhotoSplit({
  kicker,
  heading,
  paragraphs,
  image,
  alt,
  reverse = false,
}: {
  kicker: string;
  heading: string;
  paragraphs: string[];
  image?: string;
  alt?: string;
  reverse?: boolean;
}) {
  if (!image) {
    return (
      <section className="bg-[var(--surface-0)] py-16 text-[var(--ink)] sm:py-20">
        <Reveal className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <p className={eyebrow}>{kicker}</p>
          <h2 className={h2}>{heading}</h2>
          <div className="mt-5 space-y-4 text-base leading-8 text-[var(--ink-muted)]">
            {paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </Reveal>
      </section>
    );
  }
  return (
    <section className="bg-[var(--surface-0)] py-16 text-[var(--ink)] sm:py-20">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:gap-12 lg:px-8">
        <Reveal className={reverse ? "lg:order-2" : ""}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt={alt ?? ""} loading="lazy" className="aspect-[4/3] w-full rounded-[1.75rem] object-cover shadow-[0_24px_60px_rgba(11,18,32,0.16)]" />
        </Reveal>
        <Reveal delay={0.06}>
          <div>
            <p className={eyebrow}>{kicker}</p>
            <h2 className={h2}>{heading}</h2>
            <div className="mt-5 space-y-4 text-base leading-8 text-[var(--ink-muted)]">
              {paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/** Numbered cards: what's included. */
export function IncludedCards({
  kicker = "What's included",
  heading,
  items,
}: {
  kicker?: string;
  heading: string;
  items: { title: string; body?: string }[];
}) {
  return (
    <section className="bg-[var(--surface-1)] py-16 text-[var(--ink)] sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className={eyebrow}>{kicker}</p>
        <h2 className={h2}>{heading}</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, i) => (
            <Reveal key={item.title} delay={i * 0.04}>
              <div className="h-full rounded-[1.5rem] border border-[var(--hairline)] bg-[var(--card)] p-6 themed-card">
                <span className="text-sm font-semibold tabular-nums text-[#C81920]">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-2 text-lg font-semibold text-[var(--ink-strong)]">{item.title}</h3>
                {item.body ? <p className="mt-2 text-sm leading-7 text-[var(--ink-muted)]">{item.body}</p> : null}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Dark band of short "signs it's time" tiles with a call to action. */
export function SignsBand({
  heading,
  signs,
  ctaHref = "#request",
  ctaLabel = "Get my free quote",
}: {
  heading: string;
  signs: string[];
  ctaHref?: string;
  ctaLabel?: string;
}) {
  return (
    <section className="bg-[#07111b] py-16 text-white sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#ff5a60]">Signs it&apos;s time</p>
        <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">{heading}</h2>
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {signs.map((sign) => (
            <div key={sign} className="rounded-2xl border border-white/12 bg-white/[0.06] px-5 py-4 text-base text-white/90">
              {sign}
            </div>
          ))}
        </div>
        <a
          href={ctaHref}
          className="mt-8 inline-flex rounded-full bg-[#C81920] px-6 py-3 text-sm font-semibold text-white shadow-[0_16px_40px_rgba(200,25,32,0.35)] transition hover:bg-[#a8141a]"
        >
          {ctaLabel}
        </a>
      </div>
    </section>
  );
}

/** What goes into a quote, with no prices. */
export function QuoteFactors({ heading, items }: { heading: string; items: { title: string; body: string }[] }) {
  return (
    <section className="bg-[var(--surface-0)] py-16 text-[var(--ink)] sm:py-20">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
        <div>
          <p className={eyebrow}>Your quote</p>
          <h2 className={h2}>{heading}</h2>
          <p className="mt-4 text-sm leading-7 text-[var(--ink-muted)] sm:text-base">
            Every home is different, so we quote yours instead of guessing. Send a request and we&apos;ll reply the same day.
          </p>
        </div>
        <dl className="divide-y divide-[var(--hairline)] rounded-[1.5rem] border border-[var(--hairline)] bg-[var(--card)] themed-card">
          {items.map((item) => (
            <div key={item.title} className="grid gap-1 px-6 py-5 sm:grid-cols-[0.8fr_1.2fr] sm:gap-6">
              <dt className="font-semibold text-[var(--ink-strong)]">{item.title}</dt>
              <dd className="text-sm leading-7 text-[var(--ink-muted)]">{item.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/** Cities served, linking to a city page where one exists. */
export function AreasServed({ service }: { service: string }) {
  return (
    <section className="bg-[var(--surface-1)] py-14 text-[var(--ink)] sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className={eyebrow}>Service area</p>
        <h2 className="mt-3 text-2xl font-semibold text-[var(--ink-strong)] sm:text-3xl">{service} across the Triangle</h2>
        <ul className="mt-6 flex flex-wrap gap-2">
          {SERVICE_AREAS.map((area) => (
            <li key={area.name}>
              {"href" in area ? (
                <Link
                  href={area.href}
                  className="inline-flex rounded-full border border-[#C81920]/40 bg-[var(--card)] px-4 py-2 text-sm font-semibold text-[var(--ink-strong)] transition hover:border-[#C81920]"
                >
                  {area.name}, NC
                </Link>
              ) : (
                <span className="inline-flex rounded-full border border-[var(--hairline)] bg-[var(--card)] px-4 py-2 text-sm text-[var(--ink)]">
                  {area.name}, NC
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** FAQs as an accordion. */
export function FaqAccordion({ faqs, heading = "Answers to what homeowners ask most." }: { faqs: { q: string; a: string }[]; heading?: string }) {
  return (
    <section className="bg-[var(--surface-0)] py-16 text-[var(--ink)] sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <p className={eyebrow}>Common questions</p>
        <h2 className={h2}>{heading}</h2>
        <div className="mt-8 divide-y divide-[var(--hairline)] rounded-[1.5rem] border border-[var(--hairline)] bg-[var(--card)] themed-card">
          {faqs.map((faq, i) => (
            <details key={faq.q} className="group px-6 py-5" open={i === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-[var(--ink-strong)]">
                {faq.q}
                <span className="shrink-0 text-xl leading-none text-[#C81920] transition group-open:rotate-45" aria-hidden="true">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-7 text-[var(--ink-muted)] sm:text-base">{faq.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Pill chips, for add-ons and other short lists. */
export function ChipList({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li key={item} className="rounded-full border border-[var(--hairline)] bg-[var(--card)] px-4 py-2 text-sm text-[var(--ink)]">
          {item}
        </li>
      ))}
    </ul>
  );
}
