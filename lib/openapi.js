import { parse as parseYaml } from 'yaml';

const METHODS = ['get', 'put', 'post', 'delete', 'options', 'head', 'patch', 'trace'];
export const MAX_SPEC_CHARS = 2_000_000;

export class SpecError extends Error {}

/** Parse an OpenAPI 3.x or Swagger 2.0 document given as JSON or YAML text. */
export function parseSpecText(text) {
  const trimmed = typeof text === 'string' ? text.trim() : '';
  if (!trimmed) throw new SpecError('The document is empty');
  if (trimmed.length > MAX_SPEC_CHARS) throw new SpecError('The document is larger than 2 MB');
  let doc;
  try {
    doc = trimmed.startsWith('{') ? JSON.parse(trimmed) : parseYaml(trimmed, { maxAliasCount: 100 });
  } catch {
    throw new SpecError('The document is not valid JSON or YAML');
  }
  return normalizeSpec(doc);
}

/** Reduce an OpenAPI document to what the catalogue shows. */
export function normalizeSpec(doc) {
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) {
    throw new SpecError('This is not an OpenAPI document');
  }
  const specVersion = doc.openapi
    ? `OpenAPI ${doc.openapi}`
    : doc.swagger
      ? `Swagger ${doc.swagger}`
      : null;
  if (!specVersion) throw new SpecError('Missing the "openapi" or "swagger" field');

  const info = doc.info && typeof doc.info === 'object' ? doc.info : {};
  if (!info.title) throw new SpecError('Missing info.title');

  const endpoints = [];
  for (const [path, item] of Object.entries(doc.paths ?? {})) {
    if (!item || typeof item !== 'object') continue;
    for (const method of METHODS) {
      const op = item[method];
      if (!op || typeof op !== 'object') continue;
      endpoints.push({
        method: method.toUpperCase(),
        path,
        summary: String(op.summary ?? op.operationId ?? ''),
        tags: Array.isArray(op.tags) && op.tags.length ? op.tags.map(String) : ['default'],
        deprecated: Boolean(op.deprecated),
      });
    }
  }

  const declared = Array.isArray(doc.tags) ? doc.tags.map((t) => String(t?.name ?? '')) : [];
  const used = new Set(endpoints.flatMap((e) => e.tags));
  const tags = [...declared.filter((t) => used.has(t)), ...[...used].filter((t) => !declared.includes(t))];

  return {
    title: String(info.title),
    version: String(info.version ?? ''),
    description: String(info.description ?? ''),
    specVersion,
    servers: readServers(doc),
    tags,
    endpoints,
  };
}

function readServers(doc) {
  if (Array.isArray(doc.servers)) {
    return doc.servers.map((s) => String(s?.url ?? '')).filter(Boolean);
  }
  if (doc.host) {
    const scheme = Array.isArray(doc.schemes) && doc.schemes.length ? doc.schemes[0] : 'https';
    return [`${scheme}://${doc.host}${doc.basePath ?? ''}`];
  }
  return [];
}

export function slugify(text) {
  const slug = String(text)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'api';
}

export function curlExample(server, endpoint) {
  const base = (server || 'https://api.example.com').replace(/\/+$/, '');
  return `curl -X ${endpoint.method} "${base}${endpoint.path}"`;
}
