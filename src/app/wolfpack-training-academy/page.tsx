import type { Metadata } from 'next';
import { PageBuilder } from '@/components/ui/page-builder';
import { buildMetadata } from '@/lib/site/seo';

// Kept out of search until the training content is published.
export const metadata: Metadata = buildMetadata({
  title: { absolute: 'WolfPack Training Academy | Wolf Pack Wash' },
  description:
    'Training and education from Wolf Pack Wash in Raleigh NC, coming soon. Need a service now? Request your free quote.',
  path: '/wolfpack-training-academy',
  noindex: true,
});

export default function Page() {
  return (
    <PageBuilder
      eyebrow="WolfPack Training Academy"
      title="Training and education from Wolf Pack Wash, coming soon."
      description="This page will hold training and learning resources from Wolf Pack Wash. It's on the way. Need a service in the meantime? Request a free quote and we'll get back to you fast."
      sourcePage="/wolfpack-training-academy"
      bullets={[
        'Training and learning resources from the Wolf Pack Wash team.',
        'Need a service now? Request a free quote.',
      ]}
    />
  );
}
