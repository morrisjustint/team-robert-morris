import './globals.css';
import type { Metadata } from 'next';
import { Playfair_Display, Inter } from 'next/font/google';
import {
  BROKER_ADDRESS,
  BROKER_PHONE_TEL,
  BROKERAGE_NAME,
  SITE_URL,
  TEAM_NAME,
  TEAM_PHONE_TEL,
} from '@/lib/site';

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-geist',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Team Robert Morris | Middle Tennessee Real Estate Experts',
  description:
    'Trusted real estate experts helping families and first-time home buyers move smarter across Middle Tennessee — Franklin, Brentwood, Nolensville, Spring Hill, Murfreesboro, and beyond.',
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: 'Team Robert Morris | Middle Tennessee Real Estate',
    description:
      'Helping families move smarter across Middle Tennessee since day one.',
    url: SITE_URL,
    siteName: TEAM_NAME,
    type: 'website',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Team Robert Morris | Middle Tennessee Real Estate',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Team Robert Morris | Middle Tennessee Real Estate',
    description:
      'Helping families move smarter across Middle Tennessee since day one.',
    images: ['/og-image.png'],
  },
};

const realEstateAgentJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'RealEstateAgent',
  name: TEAM_NAME,
  url: SITE_URL,
  telephone: TEAM_PHONE_TEL,
  address: {
    '@type': 'PostalAddress',
    streetAddress: BROKER_ADDRESS.street,
    addressLocality: BROKER_ADDRESS.city,
    addressRegion: BROKER_ADDRESS.state,
    postalCode: BROKER_ADDRESS.zip,
    addressCountry: 'US',
  },
  parentOrganization: {
    '@type': 'RealEstateAgent',
    name: BROKERAGE_NAME,
    telephone: BROKER_PHONE_TEL,
    address: {
      '@type': 'PostalAddress',
      streetAddress: BROKER_ADDRESS.street,
      addressLocality: BROKER_ADDRESS.city,
      addressRegion: BROKER_ADDRESS.state,
      postalCode: BROKER_ADDRESS.zip,
      addressCountry: 'US',
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${inter.variable}`}
    >
      <body className={`${inter.className} antialiased`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(realEstateAgentJsonLd),
          }}
        />
        {children}
      </body>
    </html>
  );
}
