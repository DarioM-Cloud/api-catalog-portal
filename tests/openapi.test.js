import { describe, expect, it } from 'vitest';

import { SpecError, curlExample, normalizeSpec, parseSpecText, slugify } from '../lib/openapi';

const OPENAPI3 = {
  openapi: '3.0.3',
  info: { title: 'Demo', version: '1.0.0', description: 'Test API' },
  servers: [{ url: 'https://api.example.com/v1' }],
  tags: [{ name: 'b' }, { name: 'a' }, { name: 'unused' }],
  paths: {
    '/items': {
      parameters: [{ name: 'q', in: 'query' }],
      get: { tags: ['a'], summary: 'List items' },
      post: { tags: ['b'], operationId: 'createItem' },
    },
    '/items/{id}': { delete: { deprecated: true } },
  },
};

describe('normalizeSpec', () => {
  it('reads an OpenAPI 3 document', () => {
    const api = normalizeSpec(OPENAPI3);
    expect(api.title).toBe('Demo');
    expect(api.specVersion).toBe('OpenAPI 3.0.3');
    expect(api.servers).toEqual(['https://api.example.com/v1']);
    expect(api.endpoints).toHaveLength(3);
  });

  it('ignores non-method keys such as parameters', () => {
    const methods = normalizeSpec(OPENAPI3).endpoints.map((e) => e.method);
    expect(methods).toEqual(['GET', 'POST', 'DELETE']);
  });

  it('uses operationId when there is no summary and marks deprecated endpoints', () => {
    const [, post, del] = normalizeSpec(OPENAPI3).endpoints;
    expect(post.summary).toBe('createItem');
    expect(del.deprecated).toBe(true);
    expect(del.tags).toEqual(['default']);
  });

  it('keeps declared tag order, drops unused tags and appends undeclared ones', () => {
    expect(normalizeSpec(OPENAPI3).tags).toEqual(['b', 'a', 'default']);
  });

  it('builds the server URL of a Swagger 2 document', () => {
    const api = normalizeSpec({
      swagger: '2.0', info: { title: 'Old' }, host: 'old.example.com', basePath: '/v2',
      schemes: ['https'], paths: {},
    });
    expect(api.specVersion).toBe('Swagger 2.0');
    expect(api.servers).toEqual(['https://old.example.com/v2']);
  });

  it.each([
    [null, 'not an OpenAPI'],
    [[], 'not an OpenAPI'],
    [{ info: { title: 'x' } }, 'openapi'],
    [{ openapi: '3.0.0', info: {} }, 'info.title'],
  ])('rejects invalid documents', (doc, message) => {
    expect(() => normalizeSpec(doc)).toThrow(SpecError);
    expect(() => normalizeSpec(doc)).toThrow(new RegExp(message, 'i'));
  });
});

describe('parseSpecText', () => {
  it('parses JSON and YAML', () => {
    expect(parseSpecText(JSON.stringify(OPENAPI3)).title).toBe('Demo');
    const yaml = 'openapi: 3.1.0\ninfo:\n  title: From YAML\n  version: "2"\npaths:\n  /x:\n    get: {}\n';
    const api = parseSpecText(yaml);
    expect(api.title).toBe('From YAML');
    expect(api.endpoints[0]).toMatchObject({ method: 'GET', path: '/x' });
  });

  it.each(['', '   ', '{not json', 'a: [unclosed'])('rejects unreadable text %j', (text) => {
    expect(() => parseSpecText(text)).toThrow(SpecError);
  });

  it('rejects YAML alias bombs', () => {
    const bomb = ['a: &a [x, x, x, x, x, x, x, x, x, x]']
      .concat(Array.from({ length: 12 }, (_, i) => {
        const prev = i === 0 ? 'a' : `l${i - 1}`;
        return `l${i}: &l${i} [*${prev}, *${prev}, *${prev}, *${prev}, *${prev}, *${prev}, *${prev}, *${prev}, *${prev}, *${prev}]`;
      }))
      .join('\n');
    expect(() => parseSpecText(bomb)).toThrow(SpecError);
  });

  it('rejects documents larger than 2 MB', () => {
    expect(() => parseSpecText(`{"x":"${'a'.repeat(2_000_001)}"}`)).toThrow(/2 MB/);
  });
});

describe('helpers', () => {
  it('slugify', () => {
    expect(slugify('Currency Exchange Rates')).toBe('currency-exchange-rates');
    expect(slugify('Café API!')).toBe('cafe-api');
    expect(slugify('***')).toBe('api');
  });

  it('curlExample joins server and path without double slashes', () => {
    expect(curlExample('https://a.example.com/v1/', { method: 'GET', path: '/items' }))
      .toBe('curl -X GET "https://a.example.com/v1/items"');
  });
});
