'use client';

import { useState } from 'react';

import { curlExample, slugify } from '../lib/openapi';
import MethodBadge from './MethodBadge';

/** Everything about one API: facts, servers and endpoints grouped by tag. */
export default function ApiDetail({ api, headingLevel = 1 }) {
  const [status, setStatus] = useState('');
  const Title = `h${headingLevel}`;
  const Section = `h${headingLevel + 1}`;
  const Group = `h${headingLevel + 2}`;
  const server = api.servers[0] ?? '';
  const groups = api.tags
    .map((tag) => [tag, api.endpoints.filter((e) => e.tags.includes(tag))])
    .filter(([, endpoints]) => endpoints.length);

  async function copy(endpoint) {
    const label = `${endpoint.method} ${endpoint.path}`;
    try {
      await navigator.clipboard.writeText(curlExample(server, endpoint));
      setStatus(`Copied the curl command for ${label}`);
    } catch {
      setStatus('Copy failed: the browser blocked clipboard access');
    }
  }

  return (
    <article className="api-detail">
      <header>
        <Title>{api.title}</Title>
        <p className="meta">
          Version {api.version || 'not set'} · {api.specVersion} · {api.endpoints.length} endpoints
        </p>
        {api.description && <p className="lead">{api.description}</p>}
      </header>

      <section aria-labelledby={`${api.slug}-servers`}>
        <Section id={`${api.slug}-servers`}>Servers</Section>
        {api.servers.length ? (
          <ul className="servers">
            {api.servers.map((s) => (
              <li key={s}>
                <code>{s}</code>
              </li>
            ))}
          </ul>
        ) : (
          <p>No server is declared in the document.</p>
        )}
      </section>

      <section aria-labelledby={`${api.slug}-endpoints`}>
        <Section id={`${api.slug}-endpoints`}>Endpoints</Section>
        {groups.map(([tag, endpoints]) => {
          const id = `${api.slug}-tag-${slugify(tag)}`;
          return (
            <section key={tag} aria-labelledby={id} className="endpoint-group">
              <Group id={id}>{tag}</Group>
              {/* Focusable so keyboard users can scroll the table on narrow screens. */}
              <div className="table-wrap" tabIndex={0} role="region" aria-label={`Endpoints tagged ${tag}`}>
                <table className="endpoints">
                  <caption className="visually-hidden">Endpoints tagged {tag}</caption>
                  <thead>
                    <tr>
                      <th scope="col">Method</th>
                      <th scope="col">Path</th>
                      <th scope="col">Summary</th>
                      <th scope="col">
                        <span className="visually-hidden">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {endpoints.map((e) => (
                      <tr key={`${e.method} ${e.path}`}>
                        <td>
                          <MethodBadge method={e.method} />
                        </td>
                        <td>
                          <code>{e.path}</code>
                          {e.deprecated && <span className="deprecated">Deprecated</span>}
                        </td>
                        <td>{e.summary || 'No summary'}</td>
                        <td>
                          <button type="button" className="btn btn-small" onClick={() => copy(e)}
                            aria-label={`Copy curl command for ${e.method} ${e.path}`}>
                            Copy curl
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })}
      </section>

      <p className="visually-hidden" role="status" aria-live="polite">
        {status}
      </p>
    </article>
  );
}
