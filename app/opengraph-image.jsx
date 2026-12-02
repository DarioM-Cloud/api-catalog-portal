import { ImageResponse } from 'next/og';

// Social preview card (LinkedIn, Slack, X...). Rendered once at build time.
export const alt = 'API Catalog: browse, search and import REST APIs from their OpenAPI documents';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const METHODS = [
  { name: 'GET', bg: '#e3f0e6', fg: '#1e6b34' },
  { name: 'POST', bg: '#e1ecfa', fg: '#1f5fae' },
  { name: 'PUT', bg: '#fbefdc', fg: '#8a4b07' },
  { name: 'DELETE', bg: '#fbe4e2', fg: '#a3201a' },
];

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 80px',
          background: '#f7f8fa',
          color: '#1b2430',
          fontFamily: 'sans-serif',
          borderTop: '16px solid #1f5fae',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 34, color: '#1f5fae', fontWeight: 700 }}>API Catalog</div>
          <div style={{ fontSize: 66, fontWeight: 700, lineHeight: 1.1, marginTop: 24, maxWidth: 1000 }}>
            Find an API, see every endpoint, copy a ready-to-run request
          </div>
        </div>
        <div style={{ display: 'flex', gap: 20 }}>
          {METHODS.map((m) => (
            <div
              key={m.name}
              style={{
                display: 'flex',
                padding: '12px 26px',
                borderRadius: 10,
                background: m.bg,
                color: m.fg,
                fontSize: 30,
                fontWeight: 700,
              }}
            >
              {m.name}
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 28, color: '#4d5a69' }}>
          <div style={{ display: 'flex' }}>Next.js | React | OpenAPI | WCAG 2.2</div>
          <div style={{ display: 'flex' }}>api-catalog-portal.vercel.app</div>
        </div>
      </div>
    ),
    size,
  );
}
