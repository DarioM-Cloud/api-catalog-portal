import Link from 'next/link';

import './globals.css';

export const metadata = {
  title: { default: 'API Catalog', template: '%s · API Catalog' },
  description: 'Browse and search REST APIs built from their OpenAPI documents.',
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
      </body>
    </html>
  );
}
