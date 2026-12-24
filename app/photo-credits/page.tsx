import type { Metadata } from 'next';
import PageHeader from '@/components/PageHeader';
import Photo from '@/components/Photo';
import { LICENSE_URLS, PHOTOS, type Photo as PhotoInfo, type PhotoId } from '@/lib/photos';

export const metadata: Metadata = {
  title: 'Photo credits',
  description: 'Who took the photos on SoCal Open Roster, and the license each one is shared under.',
  alternates: { canonical: '/photo-credits' },
  robots: { index: false, follow: true },
};

export default function PhotoCreditsPage() {
  return (
    <>
      <PageHeader title="Photo credits" photo="net">
        <p>Thank you to the photographers who share their work. Photos were cropped and resized to fit.</p>
      </PageHeader>
      <ul className="page grid gap-x-6 gap-y-9 py-12 sm:grid-cols-2 lg:grid-cols-3">
        {(Object.entries(PHOTOS) as [PhotoId, PhotoInfo][]).map(([id, photo]) => (
          <li key={id}>
            <div className="h-48 overflow-hidden rounded-lg">
              <Photo id={id} sizes="(min-width: 1024px) 24rem, 50vw" />
            </div>
            <p className="mt-3 font-semibold leading-snug">{photo.alt}</p>
            <p className="mt-1 text-socal-slate">
              {photo.by},{' '}
              <a className="link" href={LICENSE_URLS[photo.license]}>
                {photo.license === 'Burst' ? 'Burst license' : photo.license}
              </a>
              .{' '}
              <a className="link" href={photo.source}>
                See the original
              </a>
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
