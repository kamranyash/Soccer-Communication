import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import Photo from '@/components/Photo';
import { ARTICLES, articlePath, type Article } from '@/lib/articles';
import { formatDay } from '@/lib/format';
import { GUIDES } from '@/lib/guides';
import { openGraph, pageTitle } from '@/lib/metadata';
import { SITE_URL } from '@/lib/site';
import { breadcrumbs } from '@/lib/structured-data';
import { dayOf } from '@/lib/tournament-dates';

const title = 'Soccer Articles for SoCal Players and Parents';
const description =
  'Short reads for Southern California soccer families: rules, tryouts, high school and club, tournaments and pickup. Every fact links to where it came from.';

export const metadata: Metadata = {
  title: pageTitle(title),
  description,
  alternates: { canonical: '/articles' },
  openGraph: openGraph({ title, description, url: '/articles' }),
};

/** After these, older articles are only listed by title. */
const WITH_TEXT = 12;

const When = ({ article }: { article: Article }) => (
  <>
    <span className="mr-2.5 font-semibold">{article.topic}</span>
    <time dateTime={article.published} className="whitespace-nowrap">{formatDay(dayOf(article.published))}</time>
  </>
);

export default function ArticlesPage() {
  const [newest, ...rest] = ARTICLES;
  const older = rest.slice(WITH_TEXT);
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            breadcrumbs([{ name: 'Articles', path: '/articles' }]),
            {
              '@type': 'ItemList',
              itemListElement: ARTICLES.slice(0, WITH_TEXT + 1).map((a, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                name: a.title,
                url: `${SITE_URL}${articlePath(a)}`,
              })),
            },
          ],
        }}
      />
      <div className="page pt-8 sm:pt-12">
        <h1 className="text-title">Articles</h1>
        <p className="mt-2 text-lg leading-snug text-socal-slate [text-wrap:balance]">
          Rules, tryouts and everything around the game in Southern California.
        </p>
      </div>

      <div className="page space-y-14 pt-6 sm:space-y-20 sm:pt-9">
        <Link
          href={articlePath(newest)}
          className="on-dark group block overflow-hidden rounded-2xl bg-socal-night text-white lg:grid lg:grid-cols-[1.35fr_1fr]"
        >
          <span className="block h-48 sm:h-80 lg:order-1 lg:h-auto lg:min-h-[24rem]">
            <Photo id={newest.photo} sizes="(min-width: 1024px) 42rem, 100vw" eager />
          </span>
          <span className="flex flex-col justify-end p-5 sm:p-9 lg:p-11">
            <span className="text-white/80">
              <When article={newest} />
            </span>
            <h2 className="mt-2 text-title group-hover:underline group-hover:decoration-socal-bib group-hover:decoration-4 group-hover:underline-offset-[6px]">
              {newest.title}
            </h2>
            <span className="mt-3 text-lg leading-snug text-white/85 sm:mt-4">{newest.intro}</span>
          </span>
        </Link>

        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[1fr_17rem]">
          <div>
            {rest.length > 0 && (
              <ul className="-mt-6 divide-y divide-socal-line">
                {rest.slice(0, WITH_TEXT).map((article) => (
                  <li key={article.slug}>
                    <Link href={articlePath(article)} className="group block py-6 sm:grid sm:grid-cols-[7.5rem_1fr] sm:gap-x-6">
                      <span className="text-socal-slate sm:pt-1 sm:[&>*]:block">
                        <When article={article} />
                      </span>
                      <span className="mt-1 block sm:mt-0">
                        <h2 className="text-heading group-hover:text-socal-blue group-hover:underline group-hover:underline-offset-4">
                          {article.title}
                        </h2>
                        <span className="mt-1.5 block max-w-[37rem] text-socal-slate">{article.intro}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {older.length > 0 && (
              <section className="mt-10">
                <h2 className="text-heading">Older articles</h2>
                <ul className="mt-4 gap-x-10 sm:columns-2">
                  {older.map((article) => (
                    <li key={article.slug} className="mb-2.5 break-inside-avoid leading-snug">
                      <Link href={articlePath(article)} className="link">{article.title}</Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
          <aside className="self-start lg:border-l lg:border-socal-line lg:pl-8">
            <h2 className="text-subheading">Guides we keep up to date</h2>
            <ul className="mt-3 space-y-2">
              {GUIDES.map((g) => (
                <li key={g.slug}>
                  <Link href={`/guides/${g.slug}`} className="link">{g.short}</Link>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </>
  );
}
