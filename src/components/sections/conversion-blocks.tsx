import Link from "next/link";
import { fiveStarReviews } from "@/lib/site/reviews";
import { relatedServices } from "@/lib/site/service-links";
import { QuickRequestForm } from "@/components/sections/quick-request-form";
import { Reveal } from "@/components/ui/reveal";
import { siteConfig } from "@/lib/site/config";

/** Reviews shown on service and area pages. Only reviews that name no staff member. */
const featuredAuthors = ["Henna K.", "Tim R.", "Harita P."];
const featuredReviews = featuredAuthors
  .map((author) => fiveStarReviews.find((r) => r.author === author))
  .filter((r): r is (typeof fiveStarReviews)[number] => Boolean(r));

function Stars() {
  return (
    <div className="flex gap-0.5 text-[#F5B301]" aria-label="5 out of 5 stars">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" />
        </svg>
      ))}
    </div>
  );
}

/**
 * Guarantee, reviews and a request form with an urgency line.
 * Wording reuses the site's existing guarantee (terms of service, section 7) and real Google reviews.
 */
export function TrustSection({
  service = "",
  showGuarantee = true,
  showForm = true,
}: {
  service?: string;
  showGuarantee?: boolean;
  showForm?: boolean;
}) {
  return (
    <section className="bg-[var(--surface-0)] py-16 text-[var(--ink)] sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {showGuarantee && (
          <Reveal>
            <div className="mb-10 rounded-[2rem] border border-[#C81920]/25 bg-[linear-gradient(135deg,rgba(200,25,32,0.14),rgba(200,25,32,0.03))] p-7 sm:p-9">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#C81920]">Our guarantee</p>
              <h2 className="mt-3 text-2xl font-semibold text-[var(--ink-strong)] sm:text-3xl">100% satisfaction guaranteed on every job.</h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-[var(--ink-muted)] sm:text-base">
                If you&apos;re not happy with a finished service, tell us within 48 hours and we&apos;ll come back and fix it at no extra
                charge.{" "}
                <Link href="/terms-of-service" className="font-semibold text-[var(--ink)] underline underline-offset-4">
                  See how it works
                </Link>
                .
              </p>
            </div>
          </Reveal>
        )}

        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#C81920]">What neighbors say</p>
            <h2 className="mt-3 text-3xl font-semibold text-[var(--ink-strong)] sm:text-4xl">Real reviews from Triangle homeowners.</h2>
          </div>
          <Link href="/reviews" className="text-sm font-semibold text-[var(--ink)] underline-offset-4 hover:underline">
            Read more reviews
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {featuredReviews.map((review, index) => (
            <Reveal key={review.author} delay={index * 0.06}>
              <figure className="flex h-full flex-col rounded-[1.75rem] border border-[var(--hairline)] bg-[var(--card)] p-6 themed-card">
                <Stars />
                <blockquote className="mt-4 flex-1 text-sm leading-7 text-[var(--ink-muted)]">&ldquo;{review.text}&rdquo;</blockquote>
                <figcaption className="mt-4 text-xs font-semibold text-[var(--ink)]">
                  {review.author} <span className="font-normal text-[var(--ink-faint)]">· {review.location}</span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>

        {showForm && (
          <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-center">
            <Reveal>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#C81920]">Get on the schedule</p>
                <h2 className="mt-3 text-3xl font-semibold text-[var(--ink-strong)] sm:text-4xl">Our calendar fills up in busy season.</h2>
                <p className="mt-4 max-w-xl text-sm leading-7 text-[var(--ink-muted)] sm:text-base">
                  The sooner you ask, the sooner you&apos;re on it. Send a request now and we&apos;ll reply the same day with your quote and the
                  next open date.
                </p>
                <a href={siteConfig.phoneHref} className="mt-5 inline-block text-sm font-semibold text-[var(--ink)] underline-offset-4 hover:underline">
                  Or call {siteConfig.phoneDisplay}
                </a>
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <QuickRequestForm service={service} />
            </Reveal>
          </div>
        )}
      </div>
    </section>
  );
}

/** Links to related service pages, shown inside a service page. */
export function RelatedServices({ path }: { path: string }) {
  const items = relatedServices(path);
  if (!items.length) return null;
  return (
    <section className="bg-[var(--surface-1)] py-14 text-[var(--ink)] sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#C81920]">Often paired with this</p>
        <h2 className="mt-3 text-2xl font-semibold text-[var(--ink-strong)] sm:text-3xl">Related services</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-[1.5rem] border border-[var(--hairline)] bg-[var(--card)] p-5 transition hover:border-[#C81920]/50 themed-card"
            >
              <span className="text-base font-semibold text-[var(--ink-strong)] group-hover:text-[#C81920]">{item.label} →</span>
              <span className="mt-2 block text-sm leading-6 text-[var(--ink-muted)]">{item.blurb}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
