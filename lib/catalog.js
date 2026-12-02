import fs from 'node:fs';
import path from 'node:path';

import { parseSpecText, slugify } from './openapi';

const SPEC_DIR = path.join(process.cwd(), 'data', 'specs');

/** Built-in APIs, read from data/specs at build time. */
export function loadCatalog() {
  return fs
    .readdirSync(SPEC_DIR)
    .filter((file) => /\.(json|ya?ml)$/i.test(file))
    .sort()
    .map((file) => {
      const api = parseSpecText(fs.readFileSync(path.join(SPEC_DIR, file), 'utf8'));
      return { ...api, slug: slugify(api.title), source: 'built-in' };
    });
}

export function getApi(slug) {
  return loadCatalog().find((api) => api.slug === slug) ?? null;
}
