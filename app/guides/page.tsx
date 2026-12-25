import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import PageHeader from '@/components/PageHeader';
import TryoutLinks from '@/components/TryoutLinks';
import { GUIDES } from '@/lib/guides';
import { openGraph, pageTitle } from '@/lib/metadata';
import { breadcrumbs } from '@/lib/structured-data';

const title = 'Guides to Southern California Club Soccer';
const description =
  'Plain answers for players and parents: tryout dates, age groups by birth date, what each league is, guest playing and how to get ready for a tryout.';

export const metadata: Metadata = {
  title: pageTitle(title),
  description,
  alternates: { canonical: '/guides' },
  openGraph: openGraph({ title, description, url: '/guides' }),
};

export default function GuidesPage() {
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', ...breadcrumbs([{ name: 'Guides', path: '/guides' }]) }} />
      <PageHeader title="Guides to SoCal club soccer" photo="field" flat>
        <p>Short answers for players and parents, checked against each league’s own rules.</p>
      </PageHeader>
      <div className="page space-y-14 pt-6 sm:pt-10">
        <ul className="max-w-3xl divide-y divide-socal-line">
          {GUIDES.map((guide) => (
            <li key={guide.slug}>
              <Link href={`/guides/${guide.slug}`} className="group block py-5">
                <h2 className="text-heading group-hover:text-socal-blue group-hover:underline group-hover:underline-offset-4">
                  {guide.title}
                </h2>
                <p className="mt-1.5 text-socal-slate">{guide.description}</p>
              </Link>
            </li>
          ))}
        </ul>
        <TryoutLinks />
      </div>
    </>
  );
}
