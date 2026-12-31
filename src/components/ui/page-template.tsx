import Link from "next/link";
import { QuoteCta } from "@/components/funnel/quote-cta";

type PageTemplateProps = {
  eyebrow: string;
  title: string;
  description: string;
  image?: string;
  /** Local keyword heading (e.g. "Window Cleaning in Raleigh, NC"). When set it becomes the H1. */
  h1?: string;
  /** CSS object-position for the photo, e.g. "center 30%". */
  imagePosition?: string;
  primaryHref?: string;
  primaryLabel?: string;
  /** The page is the services list itself, so the second button calls instead of linking back here. */
  onServicesPage?: boolean;
};

const TRUST = ["Licensed & insured", "100% satisfaction guarantee", "Same-day quotes"];

/**
 * Page hero. The photo sits in its own frame (on top on phones, on the right on
 * desktop) so it is never hidden behind text or a dark overlay.
 */
export function PageTemplate({
  eyebrow,
  title,
  description,
  image,
  h1,
  imagePosition = "center",
  primaryLabel = "Get Free Quote",
  onServicesPage = false,
}: PageTemplateProps) {
  const Kicker = h1 ? "h1" : "p";
  const Headline = h1 ? "p" : "h1";
  return (
    <section className="relative isolate overflow-hidden bg-[#07111b] text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 top-6 h-72 w-72 rounded-full bg-[var(--accent)]/12 blur-3xl" />
        <div className="absolute right-0 top-1/3 h-80 w-80 rounded-full bg-[var(--accent)]/10 blur-3xl" />
      </div>
      <div
        className={`relative mx-auto grid max-w-7xl gap-7 px-4 pb-12 pt-5 sm:px-6 sm:pb-16 sm:pt-10 lg:items-center lg:gap-12 lg:px-8 lg:py-20 ${
          image ? "lg:grid-cols-[1.05fr_0.95fr]" : "max-w-4xl"
        }`}
      >
        {image ? (
          <div className="lg:order-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image}
              alt={`${eyebrow} in Raleigh NC`}
              fetchPriority="high"
              style={{ objectPosition: imagePosition }}
              className="aspect-[4/3] w-full rounded-[1.5rem] object-cover shadow-[0_30px_80px_rgba(0,0,0,0.45)] sm:rounded-[2rem]"
            />
          </div>
        ) : null}
        <div className="lg:order-1">
          <Kicker className="text-xs font-semibold uppercase tracking-[0.3em] text-[#ff5a60]">{h1 ?? eyebrow}</Kicker>
          <Headline className="mt-3 text-[2rem] font-semibold leading-[1.12] text-white sm:mt-4 sm:text-5xl sm:leading-tight">{title}</Headline>
          <p className="mt-4 max-w-2xl text-base leading-7 text-white/85 sm:mt-5 sm:leading-8">{description}</p>
          <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row">
            <QuoteCta className="inline-flex items-center justify-center rounded-full bg-[#C81920] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_16px_40px_rgba(200,25,32,0.30)] transition hover:bg-[#a8141a]">
              {primaryLabel}
            </QuoteCta>
            {onServicesPage ? (
              <a
                href="tel:+19846007038"
                className="inline-flex items-center justify-center rounded-full border border-white/20 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-white/40 hover:bg-white/10"
              >
                Call (984) 600-7038
              </a>
            ) : (
              <Link
                href="/services"
                className="inline-flex items-center justify-center rounded-full border border-white/20 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-white/40 hover:bg-white/10"
              >
                View all services
              </Link>
            )}
          </div>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-white/75">
            {TRUST.map((t) => (
              <li key={t} className="flex items-center gap-1.5">
<span className="h-1.5 w-1.5 rounded-full bg-[#ff5a60]" aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
