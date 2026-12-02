import { NextResponse } from 'next/server';

import { DEFAULT_ALLOWED_HOSTS, ImportError, fetchSpec } from '../../../lib/fetchSpec';
import { MAX_SPEC_CHARS, SpecError, parseSpecText, slugify } from '../../../lib/openapi';

export const runtime = 'nodejs';

const allowedHosts = process.env.IMPORT_ALLOWED_HOSTS
  ? process.env.IMPORT_ALLOWED_HOSTS.split(',').map((h) => h.trim().toLowerCase()).filter(Boolean)
  : DEFAULT_ALLOWED_HOSTS;

function badRequest(message) {
  return NextResponse.json({ error: message }, { status: 400 });
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return badRequest('Send a JSON body with "url" or "text"');
  }

  try {
    let text;
    if (typeof body?.url === 'string' && body.url.trim()) {
      text = await fetchSpec(body.url, { allowedHosts });
    } else if (typeof body?.text === 'string' && body.text.trim()) {
      if (body.text.length > MAX_SPEC_CHARS) return badRequest('The document is larger than 2 MB');
      text = body.text;
    } else {
      return badRequest('Enter a URL or paste a document');
    }
    const api = parseSpecText(text);
    return NextResponse.json({ api: { ...api, slug: `local-${slugify(api.title)}`, source: 'imported' } });
  } catch (err) {
    if (err instanceof ImportError || err instanceof SpecError) return badRequest(err.message);
    console.error('Unexpected import error', err);
    return NextResponse.json({ error: 'Unexpected error' }, { status: 500 });
  }
}
