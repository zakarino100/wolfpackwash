import type { Metadata } from 'next';
import { PageBuilder } from '@/components/ui/page-builder';
import { buildMetadata } from '@/lib/site/seo';

// Kept out of search until real episodes are published.
export const metadata: Metadata = buildMetadata({
  title: { absolute: 'Wolf Pack Wash Podcast' },
  description:
    'Homeowner tips and conversations about keeping your home\'s exterior clean, coming soon from Wolf Pack Wash in Raleigh NC.',
  path: '/podcast',
  noindex: true,
});

export default function Page() {
  return (
    <PageBuilder
      eyebrow="Wolf Pack Wash Podcast"
      title="Homeowner tips and conversations, coming soon."
      description="We're putting together short episodes on keeping your home's exterior clean, safe and sharp. Until they're ready, our blog has quick guides, and your free quote is one tap away."
      sourcePage="/podcast"
      bullets={[
        'Short, practical episodes for Triangle homeowners.',
        'Seasonal tips on pollen, gutters, roofs and holiday lighting.',
        'Need help now? Request a free quote and we will get back to you fast.',
      ]}
    />
  );
}
