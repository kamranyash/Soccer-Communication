import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import { FOUNDER } from '@/lib/founder';
import { openGraph } from '@/lib/metadata';
import { SUPPORT_EMAIL } from '@/lib/site';
import ContactForm from './ContactForm';

const description = 'Questions about a tryout post, a profile or your account on SoCal Open Roster? Send us a message.';

export const metadata: Metadata = {
  title: 'Contact',
  description,
  alternates: { canonical: '/contact' },
  openGraph: openGraph({ title: 'Contact', description, url: '/contact' }),
};

export default function ContactPage() {
  return (
    <>
      <PageHeader title="Contact us" photo="net">
        <p>Ask a question, report a post or profile, or tell us what&apos;s missing.</p>
      </PageHeader>
      <div className="page relative z-10 -mt-16 grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="panel">
          <ContactForm />
        </div>
        <aside className="panel">
          <h2 className="font-sans text-lg font-semibold">Prefer email?</h2>
          <p className="mt-2">
            <a href={`mailto:${SUPPORT_EMAIL}`} className="link">
              {SUPPORT_EMAIL}
            </a>
          </p>
          <p className="mt-1 text-socal-slate">
            Contact person:{' '}
            <Link href={FOUNDER.path} className="link">
              {FOUNDER.name}
            </Link>
          </p>
        </aside>
      </div>
    </>
  );
}
