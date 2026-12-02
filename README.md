# API Catalog Portal

[![CI](https://github.com/dariom-cloud/api-catalog-portal/actions/workflows/ci.yml/badge.svg)](https://github.com/dariom-cloud/api-catalog-portal/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js-16-black)
![React](https://img.shields.io/badge/React-19-blue)
![License](https://img.shields.io/badge/license-MIT-green)

**Live demo:** [api-catalog-portal.vercel.app](https://api-catalog-portal.vercel.app/)

An accessible catalogue of REST APIs built from their **OpenAPI** documents. Search APIs, browse
every endpoint grouped by tag, copy a ready-to-run `curl` request and import your own API from a
URL or by pasting its OpenAPI 3 / Swagger 2 document (JSON or YAML).

![The catalogue with search and tag filters](docs/catalogue.jpg)

![Endpoints of one API grouped by tag](docs/api-detail.jpg)

## Features

- **Catalogue** with full-text search (title, description, tags, paths) and tag filters.
- **API pages** with servers, endpoints grouped by tag, HTTP method badges, deprecated markers and
  a "Copy curl" button.
- **Import** from a URL (server-side, with SSRF protection) or by pasting a document. Imported APIs
  are kept in the browser's local storage, so the demo needs no database or account.
- Supports **OpenAPI 3.0, 3.1 and Swagger 2.0**, in JSON or YAML.
- Light and dark themes that follow the system setting.

## Quick start

Requires Node.js 22.22 or later (or 24.15 or later).

```bash
git clone https://github.com/dariom-cloud/api-catalog-portal.git
cd api-catalog-portal
npm install
npm run dev        # http://localhost:3040
npm test           # 60 unit, component and accessibility tests
npm run build      # production build
```

To add a built-in API, drop its OpenAPI file (`.json`, `.yaml` or `.yml`) into `data/specs/`.

## Accessibility (WCAG 2.2 AA)

| What | How |
|---|---|
| Keyboard | Skip link, visible focus ring, native buttons and links only |
| Screen readers | Landmarks, one `h1` per page, real tables with header cells and captions, `aria-pressed` on tag filters |
| Live feedback | Result count and copy confirmation announced through `role="status"` |
| Forms | Visible labels, hints and errors linked with `aria-describedby`, `aria-invalid` on errors |
| Small screens | No horizontal page scroll at 375 px; wide tables scroll inside a focusable region |
| Motion and colour | Respects `prefers-reduced-motion`; method badges keep at least 4.5:1 contrast |

The components are tested with **axe-core** in the test suite (colour contrast is checked in the
browser, because jsdom cannot compute colours).

## Security

| Risk | Mitigation |
|---|---|
| SSRF through "import from URL" | https only, host allow-list (`IMPORT_ALLOWED_HOSTS`), DNS resolution must give public IPs, redirects are not followed, 10 s timeout, 2 MB limit |
| Malicious documents | YAML alias expansion is capped; all text is rendered by React as plain text, never as HTML |
| Clickjacking and sniffing | `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, strict referrer policy |

Configure the allow-list with an environment variable:

```bash
IMPORT_ALLOWED_HOSTS=petstore3.swagger.io,api.apis.guru,raw.githubusercontent.com
```

## Architecture

```
app/                    Next.js App Router pages and the /api/import route
components/Catalog.jsx  Search, tag filter and cards (client component)
components/ApiDetail.jsx Servers and endpoint tables with "Copy curl"
lib/openapi.js          Parse and normalise OpenAPI 3 / Swagger 2 documents
lib/fetchSpec.js        Safe download of remote documents (SSRF guard)
lib/search.js           Search and tag helpers
data/specs/             Built-in example APIs (invented)
tests/                  Vitest + Testing Library + axe-core
```

Built-in API pages are generated statically at build time; only the import endpoint runs on the
server.

## Limitations

- The SSRF guard resolves DNS before the request; a DNS-rebinding attack could still bypass it.
  Run it behind an egress proxy for a public multi-user deployment.
- Imported APIs live in one browser only (by design, for a database-free demo).
- Request and response schemas are not shown yet.

## License

MIT. Independent personal project, not affiliated with any employer. The built-in APIs are invented
examples on `example.com` domains.
