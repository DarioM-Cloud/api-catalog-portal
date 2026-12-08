import Link from 'next/link';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';

import './globals.css';

// Absolute base for the social preview URLs; Vercel sets the production domain at build time.
const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : 'http://localhost:3040';

const description =
  'Browse and search REST APIs built from their OpenAPI documents, see every endpoint and copy a ready-to-run curl request.';

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'API Catalog', template: '%s · API Catalog' },
  description,
  openGraph: { type: 'website', siteName: 'API Catalog', title: 'API Catalog', description },
  twitter: { card: 'summary_large_image' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <header className="site-header">
          <div className="container header-inner">
            <Link href="/" className="brand">
              API Catalog
            </Link>
            <nav aria-label="Main">
              <ul>
                <li>
                  <Link href="/">Catalogue</Link>
                </li>
                <li>
                  <Link href="/import">Import an API</Link>
                </li>
                <li>
                  <a href="https://github.com/dariom-cloud/api-catalog-portal">Source code</a>
                </li>
              </ul>
            </nav>
          </div>
        </header>
        <main id="main" className="container" tabIndex={-1}>
          {children}
        </main>
        <footer className="site-footer">
          <div className="container">
            Independent portfolio project. The built-in APIs are invented examples.
          </div>
        </footer>
        {/* Cookie-free visit counts and real-user speed; they only send data on Vercel deployments. */}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
