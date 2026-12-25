'use client';

import Logo from '@/components/Logo';
import { SITE_NAME } from '@/lib/site';
import { franklin } from './font';
import './globals.css';

/**
 * Shown when the layout around every page breaks, so it can't use the nav bar, the footer or
 * anything that needs them. The links load a fresh page for the same reason.
 */
export default function GlobalError() {
  return (
    <html lang="en" className={franklin.variable}>
      <body className="on-dark flex min-h-screen flex-col bg-socal-night text-white">
        <title>{`Something broke | ${SITE_NAME}`}</title>
        <main className="page flex flex-1 flex-col items-start justify-center py-16">
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" aria-label="SoCal Open Roster home">
            <Logo />
          </a>
          <h1 className="mt-10 text-title">This page didn’t load</h1>
          <p className="mt-4 max-w-md text-white/80">
            Something on our side failed. Try again, and if it keeps happening, let us know.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={() => window.location.reload()} className="btn-bib">Try again</button>
            <a href="/contact" className="btn-ghost">Contact us</a>
          </div>
        </main>
      </body>
    </html>
  );
}
