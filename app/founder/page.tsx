import type { Metadata } from 'next';
import Link from 'next/link';
import FounderCard from '@/components/FounderCard';
import JsonLd from '@/components/JsonLd';
import { FOUNDER, founderRef } from '@/lib/founder';
import { openGraph } from '@/lib/metadata';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import { breadcrumbs } from '@/lib/structured-data';

const title = `${FOUNDER.name}, Founder of ${SITE_NAME}`;
const description = `${FOUNDER.name} started ${SITE_NAME} in December 2026, ran a Los Angeles soccer camp for three summers and refereed more than 40 AYSO games.`;

// The share picture beside this page takes the place of the usual one.
const { images: _default, ...og } = openGraph({ title, description, url: FOUNDER.path });

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: FOUNDER.path },
  openGraph: og,
};

export default function FounderPage() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            breadcrumbs([{ name: 'Founder', path: FOUNDER.path }]),
            {
              '@type': 'ProfilePage',
              '@id': `${SITE_URL}${FOUNDER.path}#webpage`,
              url: `${SITE_URL}${FOUNDER.path}`,
              name: title,
              description,
              inLanguage: 'en-US',
              mainEntity: {
                ...founderRef,
                jobTitle: 'Founder',
                image: `${SITE_URL}${FOUNDER.photo}`,
                worksFor: { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: SITE_NAME, url: SITE_URL },
                sameAs: [FOUNDER.linkedin],
              },
            },
          ],
        }}
      />

      {/* On a wide screen the grass runs down the whole right side and the card stays in view beside the letter. */}
      <div className="lg:grid lg:grid-cols-[58fr_42fr]">
        <div className="on-dark bg-socal-night px-5 pb-9 pt-10 text-white sm:px-8 lg:pb-16 lg:pl-[max(2rem,calc(50vw-36rem))] lg:pt-28">
          <h1 className="text-hero">{FOUNDER.name}</h1>
          <p className="mt-4 text-xl font-semibold text-socal-bib sm:mt-6 sm:text-2xl">Founder of {SITE_NAME}</p>
        </div>
        <div className="turf py-10 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:py-0">
          <div className="lg:sticky lg:top-[var(--header)] lg:py-14">
            <FounderCard />
          </div>
        </div>
        <div className="px-5 pb-14 pt-10 sm:px-8 sm:pb-20 sm:pt-14 lg:pl-[max(2rem,calc(50vw-36rem))] lg:pr-14">
          <div className="max-w-[41rem] space-y-5 text-lg leading-relaxed sm:space-y-6 sm:text-[1.3125rem] sm:leading-[1.6]">
            <p>
              Hi, I’m Kamran. I started this site in December 2026 so club players and coaches in Southern California could find each other.
            </p>
            <p>
              For three summers I ran <strong>Kamp Futbal</strong>, a soccer camp I founded in Los Angeles. About 25 kids came each year, ages 5
              to 12, including kids with disabilities. I ran the training and everything that has to happen before anyone kicks a ball:
              registration, scheduling and talking with parents.
            </p>
            <p>
              I also trained kids one on one at a local park and <strong>refereed more than 40 AYSO games</strong>.
            </p>
            <p>
              Families plan their evenings around tryout dates, so we list a club’s tryout{' '}
              <strong>only when the club’s own website shows it</strong>. If the club leaves out a time or a field, we leave it out too.
            </p>
            <p>
              Now I study economics and data science at UC Berkeley. I also co-founded{' '}
              <a href="https://zykostudy.com" className="link">
                ZykoStudy
              </a>
              , which turns students’ own notes into arcade games.
            </p>
            <p>If something on this site is wrong or missing, tell me.</p>
          </div>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link href="/contact" className="btn-primary">
              Send me a message
            </Link>
            <span className="flex gap-6">
              <a href={FOUNDER.website} rel="me noopener" className="link">
                My website
              </a>
              <a href={FOUNDER.linkedin} rel="me noopener" className="link">
                LinkedIn
              </a>
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
