import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { Geist, Geist_Mono } from 'next/font/google';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { SITE } from '@/data/site';
import './globals.css';

const sans = Geist({ variable: '--font-sans-face', subsets: ['latin'] });
const mono = Geist_Mono({ variable: '--font-mono-face', subsets: ['latin'] });

const TITLE = `${SITE.name}: programs wired into networks, each with its own rules`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: TITLE, template: `%s | ${SITE.name}` },
  description: SITE.description,
  openGraph: { title: TITLE, description: SITE.description, siteName: SITE.name, type: 'website', url: '/' },
  twitter: { card: 'summary_large_image', title: TITLE, description: SITE.description },
};

// Google Analytics 4, on Vercel production only and only once GA_MEASUREMENT_ID (a G-… id) is set there, so previews and
// local dev send no hits.
const GA_ID = process.env.VERCEL_ENV === 'production' ? process.env.GA_MEASUREMENT_ID || null : null;

export const viewport: Viewport = { themeColor: '#0a0a0a' };

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} antialiased`}>
      <body className="min-h-screen">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-30 focus:rounded focus:bg-green focus:px-3 focus:py-1.5 focus:text-black">
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        {GA_ID && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
            <Script id="ga4" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
