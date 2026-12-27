import Link from "next/link";
import { ServiceRequestForm } from "@/components/sections/service-request-form";
import { TrustSection, RelatedServices } from "@/components/sections/conversion-blocks";
import { AreasServed, ChipList, FaqAccordion, IncludedCards, PhotoSplit, QuoteFactors } from "@/components/sections/service-blocks";
import { JsonLd } from "@/components/seo/json-ld";
import { Reveal } from "@/components/ui/reveal";
import { SafeImage } from "@/components/ui/safe-image";
import { siteConfig } from "@/lib/site/config";
import { buildFaqJsonLd, buildServiceJsonLd } from "@/lib/site/seo";
import { interiorDetails } from "@/lib/site/service-details";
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

export function InteriorServicePage({ page, hero, gallery }: Props) {
  const path = `/${page.slug}`;
  const formId = "request-form";
  const extra = interiorDetails[page.slug];
  const faqs = extra ? [...page.faqs, ...extra.faqs] : page.faqs;

  return (
    <>
      <JsonLd data={buildServiceJsonLd({ name: page.service, description: page.subhead, path })} />
      <JsonLd data={buildFaqJsonLd(faqs)} />

      {/* Hero: photo in its own frame (first on phones), copy, and the request form */}
      <section className="relative isolate overflow-hidden bg-[#07111b] text-white">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-24 top-6 h-72 w-72 rounded-full bg-[#C81920]/12 blur-3xl" />
        </div>
        <div className="relative mx-auto grid max-w-7xl gap-7 px-4 pb-12 pt-5 sm:px-6 sm:pt-10 lg:grid-cols-2 lg:gap-x-12 lg:px-8 lg:py-16">
          <SafeImage
            src={hero.desktop}
            alt={`${page.service} in Raleigh, Cary and Apex NC`}
            eager
            objectPosition={extra?.heroPosition}
            className="aspect-[4/3] w-full rounded-[1.5rem] object-cover shadow-[0_30px_80px_rgba(0,0,0,0.45)] sm:rounded-[2rem] lg:col-start-1 lg:row-start-2 lg:aspect-[16/9]"
          />
          <div className="lg:col-start-1 lg:row-start-1">
            <h1 className="text-xs font-semibold uppercase tracking-[0.3em] text-[#ff5a60]">{extra?.h1 ?? page.eyebrow}</h1>
            <p className="mt-3 text-[2rem] font-semibold leading-[1.12] text-white sm:text-5xl sm:leading-tight">{page.title}</p>
            <p className="mt-4 max-w-2xl text-base leading-7 text-white/85 sm:leading-8">{page.subhead}</p>
            <p className="mt-4 text-lg font-semibold text-[#f5c451]">{page.offerLine}</p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {TRUST_CHIPS.map((chip) => (
                <li key={chip} className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white">
                  {chip}
                </li>
              ))}
            </ul>
          </div>
          <div className="scroll-mt-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
            <ServiceRequestForm
              id={formId}
              service={page.service}
              ctaLabel={page.ctaLabel}
              thankYou={page.thankYou}
              timingOptions={timingOptions}
              extraField={page.extraField}
            />
          </div>
        </div>
      </section>

      {extra ? (
        <PhotoSplit
          kicker={`${page.service} near you`}
          heading="Done right the first time."
          paragraphs={extra.intro}
          image={page.steps[1]?.image ?? hero.desktop}
          alt={page.steps[1]?.title ?? page.service}
        />
      ) : null}

      {/* Results gallery */}
      <section className="bg-[var(--surface-1)] py-16 text-[var(--ink)] sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className={eyebrowClass}>What to expect</p>
          <h2 className={h2Class}>What your home could look like.</h2>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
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

      {page.checklist ? <IncludedCards kicker={page.service} heading={page.checklist.heading} items={page.checklist.items.map((title) => ({ title }))} /> : null}

      {page.cards ? (
        <section className="bg-[var(--surface-0)] py-16 text-[var(--ink)] sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className={eyebrowClass}>Options</p>
            <h2 className={h2Class}>{page.cards.heading}</h2>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {page.cards.items.map((card) => (
                <Reveal key={card.title}>
                  <div className={`${cardClass} h-full ${card.badge ? "border-[#C81920]/60" : ""}`}>
                    {card.badge ? (
                      <span className="inline-block rounded-full bg-[#C81920] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-white">
                        {card.badge}
                      </span>
                    ) : null}
                    <h3 className="mt-3 text-xl font-semibold text-[var(--ink-strong)]">{card.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-[var(--ink-muted)]">{card.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
            {page.cards.note ? <p className="mt-4 text-sm text-[var(--ink-muted)]">{page.cards.note}</p> : null}
          </div>
        </section>
      ) : null}

      {/* Add-ons as chips, with the form link */}
      <section className="bg-[#07111b] py-16 text-white sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#ff5a60]">Make it yours</p>
            <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">{page.offerStack.heading}</h2>
            <a
              href={`#${formId}`}
              className="mt-6 inline-flex items-center justify-center rounded-full bg-[#C81920] px-6 py-3 text-sm font-semibold text-white shadow-[0_16px_40px_rgba(200,25,32,0.35)] transition hover:bg-[#a8141a]"
            >
              {page.ctaLabel}
            </a>
          </div>
          <div className="[&_li]:border-white/15 [&_li]:bg-white/[0.07] [&_li]:text-white">
            <ChipList items={page.offerStack.items} />
          </div>
        </div>
      </section>

      {page.bundle ? (
        <section className="bg-[var(--surface-0)] pt-16 text-[var(--ink)] sm:pt-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-[1.75rem] border border-[#C81920]/25 bg-[linear-gradient(135deg,rgba(200,25,32,0.12),rgba(200,25,32,0.02))] p-6 sm:p-8">
              <h2 className="text-2xl font-semibold text-[var(--ink-strong)]">{page.bundle.heading}</h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-[var(--ink-muted)] sm:text-base">{page.bundle.body}</p>
              {page.bundle.link ? (
                <Link href={page.bundle.link.href} className="mt-4 inline-block text-sm font-semibold text-[#C81920] underline-offset-4 hover:underline">
                  {page.bundle.link.label}
                </Link>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {/* Why us, the guarantee, and how it works */}
      <section className="bg-[var(--surface-0)] py-16 text-[var(--ink)] sm:py-20">
        <div className="mx-auto max-w-7xl space-y-14 px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-stretch">
            <Reveal>
              <div className="h-full rounded-[1.75rem] bg-[#07111b] p-7 text-white sm:p-10">
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#ff5a60]">Our guarantee</p>
                <p className="mt-3 text-2xl font-semibold leading-snug sm:text-3xl">{page.guarantee}</p>
                <p className="mt-4 text-sm text-white/70">Licensed &amp; insured in North Carolina.</p>
              </div>
            </Reveal>
            <div>
              <p className={eyebrowClass}>Why homeowners choose us</p>
              <div className="mt-4 space-y-3">
                {page.why.map((item) => (
                  <p key={item} className="border-l-2 border-[#C81920] pl-4 text-sm leading-7 text-[var(--ink-muted)] sm:text-base">
                    {item}
                  </p>
                ))}
              </div>
            </div>
          </div>

          <div>
            <p className={eyebrowClass}>How it works</p>
            <h2 className={h2Class}>From request to finished job in 3 steps.</h2>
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

          {page.urgency ? (
            <div className="rounded-2xl bg-[#C81920] px-6 py-4 text-center text-sm font-semibold text-white">{page.urgency}</div>
          ) : null}
        </div>
      </section>

      {extra ? <QuoteFactors heading={`What goes into your ${page.service.toLowerCase()} quote`} items={extra.factors} /> : null}
      <TrustSection showGuarantee={false} showForm={false} />
      <AreasServed service={page.service} />
      <FaqAccordion faqs={faqs} />
      <RelatedServices path={path} />

      <section className="bg-[var(--surface-0)] py-16 text-[var(--ink)] sm:py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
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
      </section>
    </>
  );
}
