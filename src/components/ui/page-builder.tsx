import { PageTemplate } from "@/components/ui/page-template";
import { ServiceGallery } from "@/components/sections/service-gallery";
import { CtaBand } from "@/components/sections/content-sections";
import { QuickRequestForm } from "@/components/sections/quick-request-form";
import { TrustSection, RelatedServices } from "@/components/sections/conversion-blocks";
import { AreasServed, FaqAccordion, IncludedCards, QuoteFactors, SignsBand } from "@/components/sections/service-blocks";
import { formServiceFor } from "@/lib/site/service-links";
import { serviceDetails } from "@/lib/site/service-details";
import { Reveal } from "@/components/ui/reveal";
import { JsonLd } from "@/components/seo/json-ld";
import { buildFaqJsonLd, buildServiceJsonLd } from "@/lib/site/seo";
import { siteConfig } from "@/lib/site/config";

/** Pages that sell one service get Service schema; hub, about and contact pages do not. */
const servicePaths = new Set([
  "/house-washing", "/soft-washing", "/window-cleaning", "/gutter-cleaning", "/roof-washing",
  "/concrete-pressure-washing", "/driveway-pressure-washing", "/deck-pressure-washing",
  "/fence-pressure-washing", "/sidewalk-pressure-washing", "/fence-deck-cleaning",
  "/exterior-painting", "/holiday-lights-installation", "/permanent-lighting",
]);

/** Pages that get the guarantee and reviews block: every service page plus the residential, commercial and services hubs. */
const trustPaths = new Set([...servicePaths, "/residential", "/commercial", "/services"]);

type PageBuilderProps = {
  eyebrow: string;
  title: string;
  description: string;
  sourcePage: string;
  image?: string;
  bullets?: string[];
  steps?: { title: string; body: string; image?: string }[];
  gallery?: { src: string; alt: string }[];
  faqs?: { q: string; a: string }[];
  /** Content placed right under the hero, e.g. the services grid. */
  afterHero?: React.ReactNode;
};

export function PageBuilder({
  eyebrow,
  title,
  description,
  sourcePage,
  image,
  bullets = [],
  steps = [],
  gallery = [],
  faqs = [],
  afterHero,
}: PageBuilderProps) {
  const details = serviceDetails[sourcePage];
  const allFaqs = details ? [...faqs, ...details.faqs] : faqs;
  const isService = servicePaths.has(sourcePage);
  // The results gallery shows only photos the page hasn't already shown in the hero or the
  // steps, each once, and only when at least two are left.
  const shown = new Set([image, ...steps.map((step) => step.image)].filter(Boolean));
  const seen = new Set<string>();
  const freshGallery = gallery.filter((item) => {
    if (shown.has(item.src) || seen.has(item.src)) return false;
    seen.add(item.src);
    return true;
  });
  const resultsGallery = freshGallery.length >= 2 ? freshGallery : [];

  return (
    <>
      {isService && <JsonLd data={buildServiceJsonLd({ name: eyebrow, description, path: sourcePage })} />}
      {allFaqs.length > 0 && <JsonLd data={buildFaqJsonLd(allFaqs)} />}
      <PageTemplate
        eyebrow={eyebrow}
        title={title}
        description={description}
        image={image}
        h1={details?.h1}
        imagePosition={details?.heroPosition}
        onServicesPage={sourcePage === "/services"}
      />
      {afterHero}

      {/* Intro and request form */}
      <section className="bg-[var(--surface-1)] py-16 text-[var(--ink)] sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-start lg:px-8">
          <Reveal>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#C81920]">
                {details ? `${eyebrow} near you` : "Why homeowners choose us"}
              </p>
              {details ? (
                <>
                  <h2 className="mt-3 text-3xl font-semibold text-[var(--ink-strong)] sm:text-4xl">Done right the first time.</h2>
                  <div className="mt-5 space-y-4 text-base leading-8 text-[var(--ink-muted)]">
                    {details.intro.map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                  </div>
                </>
              ) : (
                <div className="mt-4 space-y-4 text-sm leading-7 text-[var(--ink-muted)] sm:text-base">
                  {/* The hero already shows the description; repeat it only when there is nothing else to say here. */}
                  {bullets.length ? null : <p>{description}</p>}
                  {bullets.length ? (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {bullets.map((bullet) => (
                        <p key={bullet} className="rounded-2xl border border-[var(--hairline)] bg-[var(--card)] p-4 text-sm leading-6 themed-card">
                          {bullet}
                        </p>
                      ))}
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <div id="request" className="flex scroll-mt-24 flex-col gap-4 rounded-[2rem] border border-[var(--hairline)] bg-[var(--card)] p-6 shadow-[0_28px_80px_rgba(11,18,32,0.08)] themed-card sm:p-8">
              <div>
                <h3 className="text-2xl font-semibold text-[var(--ink-strong)]">Request your free quote</h3>
                <p className="mt-2 text-sm leading-7 text-[var(--ink-muted)]">
                  Our calendar fills up in busy season. Send a request now and we&apos;ll reply the same day with your quote and the next open date.
                </p>
              </div>
              <QuickRequestForm service={formServiceFor(sourcePage)} bare />
              <a
                href={siteConfig.phoneHref}
                className="text-center text-sm font-semibold text-[var(--ink)] underline-offset-4 hover:underline"
              >
                Or call {siteConfig.phoneDisplay}
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      <ServiceGallery items={resultsGallery} />

      {details ? <IncludedCards heading={`What every ${eyebrow.toLowerCase()} visit includes`} items={details.included} /> : null}
      {details ? <SignsBand heading={`When your home needs ${eyebrow.toLowerCase()}`} signs={details.signs} /> : null}

      {steps.length ? (
        <section className="bg-[var(--surface-1)] py-16 text-[var(--ink)] sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-6 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#C81920]">How it works</p>
              <h2 className="mt-3 text-3xl font-semibold text-[var(--ink-strong)] sm:text-4xl">From request to finished job in 3 steps.</h2>
            </div>
            <div className="grid gap-5 md:grid-cols-3">
              {steps.map((step, index) => (
                <Reveal key={step.title} delay={index * 0.08}>
                  <div className="overflow-hidden rounded-[1.75rem] border border-[var(--hairline)] bg-[var(--card)] themed-card">
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[linear-gradient(135deg,rgba(200,25,32,0.12),var(--surface-2))]">
                      {step.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={step.image} alt={step.title} loading="lazy" className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full items-end p-5 text-sm font-semibold uppercase tracking-[0.24em] text-[var(--ink-faint)]">Step {index + 1}</div>
                      )}
                    </div>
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
        </section>
      ) : null}

      {details ? <QuoteFactors heading={`What goes into your ${eyebrow.toLowerCase()} quote`} items={details.factors} /> : null}
      {trustPaths.has(sourcePage) && <TrustSection showForm={false} />}
      {details ? <AreasServed service={eyebrow} /> : null}
      {allFaqs.length ? <FaqAccordion faqs={allFaqs} /> : null}
      {isService && <RelatedServices path={sourcePage} />}
      <CtaBand />
    </>
  );
}
