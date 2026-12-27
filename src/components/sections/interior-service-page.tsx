import Link from "next/link";
import { ServiceRequestForm } from "@/components/sections/service-request-form";
import { TrustSection } from "@/components/sections/conversion-blocks";
import { JsonLd } from "@/components/seo/json-ld";
import { Reveal } from "@/components/ui/reveal";
import { SafeImage } from "@/components/ui/safe-image";
import { siteConfig } from "@/lib/site/config";
import { buildFaqJsonLd, buildServiceJsonLd } from "@/lib/site/seo";
import { timingOptions, type InteriorServicePage as PageData } from "@/lib/site/interior-pages";

type Props = {
  page: PageData;
  hero: { desktop: string; mobile: string };
  gallery: readonly { src: string; alt: string }[];
};

const eyebrowClass = "text-xs font-semibold uppercase tracking-[0.3em] text-[#C81920]";
const h2Class = "mt-3 text-3xl font-semibold text-[var(--ink-strong)] sm:text-4xl";
const cardClass = "rounded-[1.75rem] border border-[var(--hairline)] bg-[var(--card)] p-6 themed-card";

const TRUST_CHIPS = ["Licensed & Insured", "You don't pay until you're completely happy", "Same-day quotes"];

function Check() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="mt-0.5 shrink-0 text-[#C81920]">
      <path d="M5 12.5l4.2 4.2L19 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function InteriorServicePage({ page, hero, gallery }: Props) {
  const path = `/${page.slug}`;
  const formId = "request-form";

  return (
    <>
      <JsonLd data={buildServiceJsonLd({ name: page.service, description: page.subhead, path })} />
      <JsonLd data={buildFaqJsonLd(page.faqs)} />

      {/* Hero with the request form above the fold */}
      <section className="relative isolate overflow-hidden bg-[#07111b] py-14 text-white sm:py-20">
        <SafeImage
          src={hero.desktop}
          alt={`${page.service} in Raleigh, Cary and Apex NC`}
          eager
          className="absolute inset-0 hidden h-full w-full object-cover opacity-90 sm:block"
        />
        <SafeImage
          src={hero.mobile}
          alt={`${page.service} in Raleigh, Cary and Apex NC`}
          eager
          className="absolute inset-0 h-full w-full object-cover opacity-90 sm:hidden"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#07111b]/90 via-[#07111b]/60 to-[#07111b]/30" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#ff5a60]">{page.eyebrow}</p>
            <h1 className="mt-4 text-4xl font-semibold leading-tight text-white sm:text-5xl">{page.title}</h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-white/85">{page.subhead}</p>
            <p className="mt-5 text-lg font-semibold text-[#f5c451]">{page.offerLine}</p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {TRUST_CHIPS.map((chip) => (
                <li key={chip} className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white">
                  {chip}
                </li>
              ))}
            </ul>
          </div>
          <ServiceRequestForm
            id={formId}
            service={page.service}
            ctaLabel={page.ctaLabel}
            thankYou={page.thankYou}
            timingOptions={timingOptions}
            extraField={page.extraField}
          />
        </div>
      </section>

      {/* Results gallery: placeholders until real job photos replace them */}
      <section className="bg-[var(--surface-0)] py-16 text-[var(--ink)] sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className={eyebrowClass}>What to expect</p>
          <h2 className={h2Class}>What your home could look like.</h2>
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3">
            {gallery.map((item) => (
              <SafeImage
                key={item.src}
                src={item.src}
                alt={item.alt}
                label={page.service}
                className="aspect-[3/2] w-full rounded-[1.25rem] object-cover"
              />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[var(--surface-1)] py-16 text-[var(--ink)] sm:py-20">
        <div className="mx-auto max-w-7xl space-y-14 px-4 sm:px-6 lg:px-8">
          {page.checklist ? (
            <Reveal>
              <div>
                <h2 className={h2Class}>{page.checklist.heading}</h2>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {page.checklist.items.map((item) => (
                    <li key={item} className="flex gap-3 text-sm leading-7 text-[var(--ink-muted)] sm:text-base">
                      <Check />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ) : null}

          {page.cards ? (
            <Reveal>
              <div>
                <h2 className={h2Class}>{page.cards.heading}</h2>
                <div className="mt-6 grid gap-5 md:grid-cols-3">
                  {page.cards.items.map((card) => (
                    <div key={card.title} className={`${cardClass} ${card.badge ? "border-[#C81920]/60" : ""}`}>
                      {card.badge ? (
                        <span className="inline-block rounded-full bg-[#C81920] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-white">
                          {card.badge}
                        </span>
                      ) : null}
                      <h3 className="mt-3 text-xl font-semibold text-[var(--ink-strong)]">{card.title}</h3>
                      <p className="mt-3 text-sm leading-7 text-[var(--ink-muted)]">{card.body}</p>
                    </div>
                  ))}
                </div>
                {page.cards.note ? <p className="mt-4 text-sm text-[var(--ink-muted)]">{page.cards.note}</p> : null}
              </div>
            </Reveal>
          ) : null}

          <Reveal>
            <div className={`${cardClass} sm:p-8`}>
              <h2 className="text-2xl font-semibold text-[var(--ink-strong)] sm:text-3xl">{page.offerStack.heading}</h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {page.offerStack.items.map((item) => (
                  <li key={item} className="flex gap-3 text-sm leading-7 text-[var(--ink-muted)] sm:text-base">
                    <Check />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <a
                href={`#${formId}`}
                className="mt-6 inline-flex items-center justify-center rounded-2xl bg-[#C81920] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_16px_40px_rgba(200,25,32,0.30)] transition hover:bg-[#a8141a]"
              >
                {page.ctaLabel}
              </a>
            </div>
          </Reveal>

          {page.bundle ? (
            <Reveal>
              <div className="rounded-[1.75rem] border border-[#C81920]/25 bg-[linear-gradient(135deg,rgba(200,25,32,0.12),rgba(200,25,32,0.02))] p-6 sm:p-8">
                <h2 className="text-2xl font-semibold text-[var(--ink-strong)]">{page.bundle.heading}</h2>
                <p className="mt-3 max-w-3xl text-sm leading-7 text-[var(--ink-muted)] sm:text-base">{page.bundle.body}</p>
                {page.bundle.link ? (
                  <Link href={page.bundle.link.href} className="mt-4 inline-block text-sm font-semibold text-[#C81920] underline-offset-4 hover:underline">
                    {page.bundle.link.label}
                  </Link>
                ) : null}
              </div>
            </Reveal>
          ) : null}

          {/* Guarantee */}
          <Reveal>
            <div className="rounded-[1.75rem] bg-[#07111b] p-7 text-white sm:p-10">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#ff5a60]">Our guarantee</p>
              <p className="mt-3 text-2xl font-semibold leading-snug sm:text-3xl">{page.guarantee}</p>
              <p className="mt-4 text-sm text-white/70">Licensed &amp; insured in North Carolina.</p>
            </div>
          </Reveal>

          {/* Why homeowners choose us */}
          <Reveal>
            <div>
              <h2 className={h2Class}>Why homeowners choose us</h2>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                {page.why.map((item) => (
                  <li key={item} className={`${cardClass} flex gap-3 text-sm leading-7 text-[var(--ink-muted)]`}>
                    <Check />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          {/* How it works */}
          <div>
            <p className={eyebrowClass}>How it works</p>
            <h2 className={h2Class}>A simple process from first contact to finished job.</h2>
            <div className="mt-6 grid gap-5 md:grid-cols-3">
              {page.steps.map((step, index) => (
                <Reveal key={step.title} delay={index * 0.08}>
                  <div className="overflow-hidden rounded-[1.75rem] border border-[var(--hairline)] bg-[var(--card)] themed-card">
                    <SafeImage src={step.image} alt={step.title} label={`Step ${index + 1}`} className="aspect-[4/3] w-full object-cover" />
                    <div className="p-5">
                      <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#C81920]">Step {index + 1}</p>
                      <h3 className="mt-2 text-xl font-semibold text-[var(--ink-strong)]">{step.title}</h3>
                      <p className="mt-3 text-sm leading-7 text-[var(--ink-muted)]">{step.body}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          {/* Urgency strip: shown when the page sets an urgency line */}
          {page.urgency ? (
            <div className="rounded-2xl bg-[#C81920] px-6 py-4 text-center text-sm font-semibold text-white">{page.urgency}</div>
          ) : null}

          {/* FAQ */}
          <div>
            <p className={eyebrowClass}>Common questions</p>
            <h2 className={h2Class}>Answers to what homeowners ask most.</h2>
            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              {page.faqs.map((faq) => (
                <div key={faq.q} className={cardClass}>
                  <h3 className="text-base font-semibold text-[var(--ink-strong)]">{faq.q}</h3>
                  <p className="mt-3 text-sm leading-7 text-[var(--ink-muted)]">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Related services */}
          <div>
            <p className={eyebrowClass}>Related services</p>
            <div className="mt-4 flex flex-wrap gap-3">
              {page.related.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-full border border-[var(--hairline)] px-5 py-2.5 text-sm font-semibold text-[var(--ink)] transition hover:border-[#C81920]/50 hover:bg-[var(--card)]"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="text-center">
            <h2 className={h2Class}>{page.closing}</h2>
            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a
                href={`#${formId}`}
                className="inline-flex rounded-full bg-[#C81920] px-6 py-3 text-sm font-semibold text-white shadow-[0_16px_40px_rgba(200,25,32,0.30)] transition hover:bg-[#a8141a]"
              >
                {page.ctaLabel}
              </a>
              <a href={siteConfig.phoneHref} className="text-sm font-semibold text-[var(--ink)] underline-offset-4 hover:underline">
                Or call {siteConfig.phoneDisplay}
              </a>
            </div>
          </div>
        </div>
      </section>
      <TrustSection showGuarantee={false} showForm={false} />
    </>
  );
}
