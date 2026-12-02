import { describe, expect, it, vi } from 'vitest';

import { ImportError, fetchSpec, isPrivateAddress, validateImportUrl } from '../lib/fetchSpec';

const allowedHosts = ['specs.example.org'];
const publicLookup = async () => [{ address: '93.184.216.34', family: 4 }];
const lookupTo = (address) => async () => [{ address, family: address.includes(':') ? 6 : 4 }];

function response(body, { status = 200, headers = {} } = {}) {
  return new Response(body, { status, headers });
}

describe('isPrivateAddress', () => {
  it.each(['127.0.0.1', '10.1.2.3', '172.20.0.1', '192.168.0.10', '169.254.169.254', '100.64.0.1',
    '0.0.0.0', '::1', 'fd00::1', 'fe80::1', '::ffff:10.0.0.1', 'not-an-ip'])('%s is private', (ip) => {
    expect(isPrivateAddress(ip)).toBe(true);
  });

  it.each(['93.184.216.34', '8.8.8.8', '172.32.0.1', '2606:4700::1111'])('%s is public', (ip) => {
    expect(isPrivateAddress(ip)).toBe(false);
  });
});

describe('validateImportUrl', () => {
  it('accepts an allow-listed https host', async () => {
    const url = await validateImportUrl('https://specs.example.org/api.json', { allowedHosts, lookup: publicLookup });
    expect(url.href).toBe('https://specs.example.org/api.json');
  });

  it.each([
    ['not a url', /full URL/],
    ['http://specs.example.org/api.json', /https/],
    ['https://user:pw@specs.example.org/api.json', /credentials/],
    ['https://evil.example.net/api.json', /not allowed/],
  ])('rejects %s', async (url, message) => {
    await expect(validateImportUrl(url, { allowedHosts, lookup: publicLookup })).rejects.toThrow(message);
  });

  it('rejects an allowed host that resolves to a private address', async () => {
    await expect(
      validateImportUrl('https://specs.example.org/x', { allowedHosts, lookup: lookupTo('10.0.0.8') }),
    ).rejects.toThrow(/private/);
  });
});

describe('fetchSpec', () => {
  const options = (fetchImpl) => ({ allowedHosts, lookup: publicLookup, fetchImpl });

  it('returns the body and never follows redirects', async () => {
    const fetchImpl = vi.fn(async () => response('{"openapi":"3.0.0"}'));
    await expect(fetchSpec('https://specs.example.org/a.json', options(fetchImpl))).resolves.toContain('openapi');
    expect(fetchImpl.mock.calls[0][1].redirect).toBe('manual');
  });

  it.each([
    [response('', { status: 302, headers: { location: 'http://10.0.0.1/' } }), /redirects/],
    [response('nope', { status: 404 }), /HTTP 404/],
    [response('x', { headers: { 'content-length': '5000000' } }), /2 MB/],
  ])('reports bad responses', async (res, message) => {
    await expect(fetchSpec('https://specs.example.org/a.json', options(async () => res))).rejects.toThrow(message);
  });

  it('wraps network errors', async () => {
    const fetchImpl = async () => { throw new TypeError('fetch failed'); };
    await expect(fetchSpec('https://specs.example.org/a.json', options(fetchImpl))).rejects.toThrow(ImportError);
  });
});
