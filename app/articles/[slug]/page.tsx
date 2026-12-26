import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ArticleBody from '@/components/ArticleBody';
import JsonLd from '@/components/JsonLd';
import PageHeader from '@/components/PageHeader';
import { ARTICLES, articlePath, getArticle, lastChanged, readNext } from '@/lib/articles';
import { openGraph, pageTitle } from '@/lib/metadata';
import { articleData, breadcrumbs } from '@/lib/structured-data';
import { dayOf } from '@/lib/tournament-dates';

export const dynamicParams = false;
export const generateStaticParams = () => ARTICLES.map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };

async function load(params: Props['params']) {
  const article = getArticle((await params).slug);
  if (!article) notFound();
  return article;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await load(params);
  const { title, description } = article;
  const url = articlePath(article);
  // The share picture beside this page takes the place of the usual one.
  const { images: _default, ...og } = openGraph({ title, description, url });
  return { title: pageTitle(title), description, alternates: { canonical: url }, openGraph: og };
}

const longDate = (day: string) =>
  dayOf(day).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'America/Los_Angeles' });

const PLACES = [
  { href: '/posts', label: 'Tryouts and guest spots' },
  { href: '/pickup', label: 'Pickup games' },
  { href: '/tournaments', label: 'Tournaments' },
  { href: '/guides', label: 'Guides' },
];

export default async function ArticlePage({ params }: Props) {
  const article = await load(params);
  const path = articlePath(article);
  const next = readNext(article, 5);
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            breadcrumbs([
              { name: 'Articles', path: '/articles' },
              { name: article.title, path },
            ]),
            articleData({
              title: article.title,
              description: article.description,
              path,
              image: `${path}/opengraph-image`,
              published: article.published,
              updated: lastChanged(article),
            }),
          ],
        }}
      />
      <PageHeader
        title={article.title}
        photo={article.photo}
        flat
        above={
          <p className="text-white/80">
            <Link href="/articles" className="font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-socal-bib">
              Articles
            </Link>
            <span className="ml-3">
              <time dateTime={article.published}>{longDate(article.published)}</time>
            </span>
          </p>
        }
      >
        <p>{article.intro}</p>
      </PageHeader>
      <div className="page pt-9 sm:pt-14">
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[1fr_17rem]">
          <article className="guide min-w-0">
            <ArticleBody blocks={article.body} />
            <h2>Where this comes from</h2>
            <p>
              Checked on {longDate(lastChanged(article))}. Rules change, so ask your club, school or league before you count on this.
            </p>
            <ul>
              {article.sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url}>{s.name}</a>
                </li>
              ))}
            </ul>
          </article>
          <aside className="space-y-9 self-start lg:border-l lg:border-socal-line lg:pl-8">
            {next.length > 0 && (
              <section>
                <h2 className="text-subheading">Read next</h2>
                <ul className="mt-3 space-y-3 leading-snug">
                  {next.map((a) => (
                    <li key={a.slug}>
                      <Link href={articlePath(a)} className="link">{a.title}</Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <section>
              <h2 className="text-subheading">Find a game</h2>
              <ul className="mt-3 space-y-2">
                {PLACES.map((p) => (
                  <li key={p.href}>
                    <Link href={p.href} className="link">{p.label}</Link>
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>
      </div>
    </>
  );
}
