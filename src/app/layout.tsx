import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

const about = 'Lakshmi Kiran is a computer science graduate in Dublin who works with data, machine learning and software.';

export const metadata: Metadata = {
  metadataBase: new URL('https://lakshmikirancm.github.io'),
  title: 'Lakshmi Kiran C. M, software and data, Dublin',
  description: about,
  alternates: { canonical: '/' },
  icons: { icon: '/favicon.svg' },
  openGraph: {
    type: 'website',
    url: '/',
    title: 'Lakshmi Kiran C. M',
    description: about,
    images: [
      {
        url: '/share.jpg',
        width: 1200,
        height: 630,
        alt: 'A drawing of Lakshmi driving a green and yellow auto-rickshaw past her college.',
      },
    ],
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#ff9d5c' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // the drive recolours <html> as the sky changes
    <html lang="en-IE" suppressHydrationWarning>
      <head>
        <link rel="preload" href="/fonts/onest.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <noscript>
          <style>{'#trip{height:26rem;background:#ffc98a}.stage{height:26rem}'}</style>
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
