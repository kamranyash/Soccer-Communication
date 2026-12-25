import type { Metadata, Viewport } from 'next';
import { Libre_Franklin } from 'next/font/google';
import { Suspense } from 'react';
import Counter from '@/components/Counter';
import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';
import QuickLinks from '@/components/QuickLinks';
import { openGraph } from '@/lib/metadata';
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/site';
import { Providers } from './providers';
import './globals.css';

// Franklin Gothic set the sports pages of American newspapers for most of a century. This is its open version.
const franklin = Libre_Franklin({ subsets: ['latin'], variable: '--font-franklin' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME}: Club Soccer Tryouts, Players and Coaches`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: openGraph({ title: SITE_NAME, description: SITE_DESCRIPTION, url: '/' }),
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true, 'max-image-preview': 'large' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0B1636',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={franklin.variable} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <script
          dangerouslySetInnerHTML={{
            __html: "try{localStorage.me&&document.documentElement.classList.add('member')}catch(e){}",
          }}
        />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:font-semibold"
        >
          Skip to content
        </a>
        <Providers>
          <Suspense>
            <QuickLinks />
          </Suspense>
          <Navbar />
          <main id="main" className="flex-1">
            {children}
          </main>
        </Providers>
        <Footer />
        <Counter />
      </body>
    </html>
  );
}
