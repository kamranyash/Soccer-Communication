import Link from 'next/link';
import { GUIDES, getGuide, type GuideSlug } from '@/lib/guides';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import { breadcrumbs } from '@/lib/structured-data';
import JsonLd from './JsonLd';
import PageHeader from './PageHeader';

type Props = {
  slug: GuideSlug;
  /** The short answer, up in the header. */
  answer: string;
  sources: { name: string; url: string }[];
  children: React.ReactNode;
  /** Full-width content under the article. */
  after?: React.ReactNode;
};

export default function GuidePage({ slug, answer, sources, children, after }: Props) {
  const guide = getGuide(slug);
  const url = `${SITE_URL}/guides/${slug}`;
  const checked = new Date(`${guide.checked}T12:00:00Z`).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' });
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            breadcrumbs([
              { name: 'Guides', path: '/guides' },
              { name: guide.short, path: `/guides/${slug}` },
            ]),
            {
              '@type': 'Article',
              headline: guide.title,
              description: guide.description,
              url,
              mainEntityOfPage: url,
              image: `${SITE_URL}/opengraph-image`,
              dateModified: guide.checked,
              inLanguage: 'en-US',
              author: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
              publisher: { '@id': `${SITE_URL}/#organization`, '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
            },
          ],
        }}
      />
      <PageHeader title={guide.title} photo={guide.photo} flat>
        <p>{answer}</p>
      </PageHeader>
      <div className="page space-y-14 pt-9 sm:pt-14">
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[1fr_17rem]">
          <article className="guide min-w-0">
            {children}
            <h2>Where this comes from</h2>
            <p>Checked on {checked}. Leagues change their rules, so confirm with the club or league before you count on a date.</p>
            <ul>
              {sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url}>{s.name}</a>
                </li>
              ))}
            </ul>
          </article>
          <aside className="self-start lg:border-l lg:border-socal-line lg:pl-8">
            <h2 className="text-subheading">More guides</h2>
            <ul className="mt-3 space-y-2">
              {GUIDES.filter((g) => g.slug !== slug).map((g) => (
                <li key={g.slug}>
                  <Link href={`/guides/${g.slug}`} className="link">{g.short}</Link>
                </li>
              ))}
            </ul>
          </aside>
        </div>
        {after}
      </div>
    </>
  );
}
