import { lookup as dnsLookup } from 'node:dns/promises';
import net from 'node:net';

import { MAX_SPEC_CHARS } from './openapi';

export class ImportError extends Error {}

export const DEFAULT_ALLOWED_HOSTS = ['petstore3.swagger.io', 'api.apis.guru', 'raw.githubusercontent.com'];

const PRIVATE_V4 = [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16],
  ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15],
  ['224.0.0.0', 4], ['240.0.0.0', 4],
];

function v4ToInt(ip) {
  return ip.split('.').reduce((acc, part) => (acc << 8) + Number(part), 0) >>> 0;
}

/** True for loopback, private, link-local, multicast and other non-public addresses. */
export function isPrivateAddress(ip) {
  if (net.isIPv4(ip)) {
    const value = v4ToInt(ip);
    return PRIVATE_V4.some(([base, bits]) => {
      const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0;
      return (value & mask) === (v4ToInt(base) & mask);
    });
  }
  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    const mapped = lower.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mapped) return isPrivateAddress(mapped[1]);
    return (
      lower === '::' || lower === '::1' || /^f[cd]/.test(lower) || /^fe[89ab]/.test(lower) ||
      lower.startsWith('ff')
    );
  }
  return true;
}

/** Accept only https URLs on an allow-listed host that resolves to public addresses. */
export async function validateImportUrl(raw, { allowedHosts = DEFAULT_ALLOWED_HOSTS, lookup = dnsLookup } = {}) {
  let url;
  try {
    url = new URL(String(raw).trim());
  } catch {
    throw new ImportError('Enter a full URL, for example https://petstore3.swagger.io/api/v3/openapi.json');
  }
  if (url.protocol !== 'https:') throw new ImportError('Only https URLs are allowed');
  if (url.username || url.password) throw new ImportError('URLs with credentials are not allowed');
  const host = url.hostname.toLowerCase();
  if (!allowedHosts.includes(host)) {
    throw new ImportError(`Host not allowed. Allowed hosts: ${allowedHosts.join(', ')}`);
  }
  let addresses;
  try {
    addresses = await lookup(host, { all: true });
  } catch {
    throw new ImportError(`Cannot resolve ${host}`);
  }
  if (!addresses.length || addresses.some((a) => isPrivateAddress(a.address))) {
    throw new ImportError('The host resolves to a private address');
  }
  return url;
}

/** Download an OpenAPI document safely and return its text. */
export async function fetchSpec(raw, { allowedHosts, lookup, fetchImpl = fetch, timeoutMs = 10_000 } = {}) {
  const url = await validateImportUrl(raw, { allowedHosts, lookup });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let response;
  try {
    response = await fetchImpl(url, {
      redirect: 'manual',
      signal: controller.signal,
      headers: { accept: 'application/json, application/yaml, text/yaml;q=0.9, */*;q=0.5' },
    });
  } catch {
    throw new ImportError('Could not download the document (network error or timeout)');
  } finally {
    clearTimeout(timer);
  }
  if (response.status >= 300 && response.status < 400) {
    throw new ImportError('The URL redirects; paste the final URL instead');
  }
  if (!response.ok) throw new ImportError(`The server answered HTTP ${response.status}`);
  if (Number(response.headers.get('content-length') ?? 0) > MAX_SPEC_CHARS) {
    throw new ImportError('The document is larger than 2 MB');
  }
  const text = await response.text();
  if (text.length > MAX_SPEC_CHARS) throw new ImportError('The document is larger than 2 MB');
  return text;
}
