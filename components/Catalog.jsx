'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

import { readImported } from '../lib/localStore';
import { allTags, filterApis, truncate } from '../lib/search';

export default function Catalog({ apis: builtIn }) {
  const [imported, setImported] = useState([]);
  const [query, setQuery] = useState('');
  const [tag, setTag] = useState('');

  useEffect(() => setImported(readImported()), []);

  const apis = useMemo(() => [...builtIn, ...imported], [builtIn, imported]);
  const tags = useMemo(() => allTags(apis), [apis]);
  const results = useMemo(() => filterApis(apis, query, tag), [apis, query, tag]);

  return (
    <>
      <div className="toolbar" role="search">
        <label htmlFor="api-search">Search APIs</label>
        <input id="api-search" type="search" value={query} autoComplete="off"
          placeholder="Name, endpoint or tag" onChange={(e) => setQuery(e.target.value)} />
      </div>

      <fieldset className="tag-filter">
        <legend>Filter by tag</legend>
        <button type="button" aria-pressed={tag === ''} onClick={() => setTag('')}>
          All
        </button>
        {tags.map((t) => (
          <button key={t} type="button" aria-pressed={tag === t} onClick={() => setTag(tag === t ? '' : t)}>
            {t}
          </button>
        ))}
      </fieldset>

      <p className="result-count" role="status" aria-live="polite">
        {results.length} {results.length === 1 ? 'API' : 'APIs'} found
      </p>

      {results.length ? (
        <ul className="cards">
          {results.map((api) => (
            <li key={api.slug} className="card">
              <h2>
                <Link href={api.source === 'imported' ? `/my-apis/${api.slug}` : `/apis/${api.slug}`}>
                  {api.title}
                </Link>
              </h2>
              <p className="meta">
                v{api.version || '?'} · {api.endpoints.length} endpoints
                {api.source === 'imported' && ' · imported in this browser'}
              </p>
              <p>{truncate(api.description, 150)}</p>
              <ul className="chips" aria-label={`Tags of ${api.title}`}>
                {api.tags.slice(0, 4).map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty">No API matches your search. Try another word or clear the tag filter.</p>
      )}
    </>
  );
}
