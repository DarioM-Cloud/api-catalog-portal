'use client';

import { useRouter } from 'next/navigation';
import { useId, useState } from 'react';

import ApiDetail from '../../components/ApiDetail';
import { saveImported } from '../../lib/localStore';

const EXAMPLE_URL = 'https://petstore3.swagger.io/api/v3/openapi.json';

export default function ImportPage() {
  const router = useRouter();
  const errorId = useId();
  const [mode, setMode] = useState('url');
  const [url, setUrl] = useState('');
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setPreview(null);
    setBusy(true);
    try {
      const response = await fetch('/api/import', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(mode === 'url' ? { url } : { text }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? 'The document could not be imported');
      setPreview(data.api);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function handleSave() {
    if (saveImported(preview)) router.push(`/my-apis/${preview.slug}`);
    else setError('Your browser blocked local storage, so the API could not be saved.');
  }

  return (
    <>
      <h1>Import an API</h1>
      <p className="lead">
        Load an OpenAPI 3 or Swagger 2 document (JSON or YAML). Imported APIs are saved only in
        this browser.
      </p>

      <form className="panel" onSubmit={handleSubmit} noValidate>
        <fieldset className="segmented">
          <legend>Source</legend>
          <label>
            <input type="radio" name="mode" value="url" checked={mode === 'url'}
              onChange={() => setMode('url')} />
            From a URL
          </label>
          <label>
            <input type="radio" name="mode" value="text" checked={mode === 'text'}
              onChange={() => setMode('text')} />
            Paste the document
          </label>
        </fieldset>

        {mode === 'url' ? (
          <div className="field">
            <label htmlFor="spec-url">Document URL</label>
            <p className="hint" id="url-hint">
              https only, from an allowed host. Try <code>{EXAMPLE_URL}</code>
            </p>
            <input id="spec-url" type="url" inputMode="url" value={url} required
              onChange={(e) => setUrl(e.target.value)}
              aria-describedby={error ? `url-hint ${errorId}` : 'url-hint'}
              aria-invalid={Boolean(error)} />
          </div>
        ) : (
          <div className="field">
            <label htmlFor="spec-text">OpenAPI document</label>
            <textarea id="spec-text" rows={12} value={text} required spellCheck={false}
              onChange={(e) => setText(e.target.value)}
              aria-describedby={error ? errorId : undefined} aria-invalid={Boolean(error)} />
          </div>
        )}

        {error && (
          <p id={errorId} className="error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn" disabled={busy}>
          {busy ? 'Reading the document...' : 'Preview'}
        </button>
      </form>

      {preview && (
        <section className="preview" aria-label="Preview">
          <ApiDetail api={preview} headingLevel={2} />
          <button type="button" className="btn" onClick={handleSave}>
            Add to my catalogue
          </button>
        </section>
      )}
    </>
  );
}
