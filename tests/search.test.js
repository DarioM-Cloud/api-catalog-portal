import { describe, expect, it } from 'vitest';

import { allTags, filterApis, truncate } from '../lib/search';

const apis = [
  { title: 'Pet Store', description: 'Pets and orders', tags: ['pets', 'orders'],
    endpoints: [{ method: 'GET', path: '/pets', summary: 'List pets' }] },
  { title: 'Weather Forecast', description: 'Forecasts', tags: ['forecast'],
    endpoints: [{ method: 'GET', path: '/forecast/daily', summary: 'Daily forecast' }] },
];

describe('filterApis', () => {
  it('returns everything for an empty query', () => {
    expect(filterApis(apis)).toHaveLength(2);
  });

  it('matches title, endpoints and tags, case-insensitively', () => {
    expect(filterApis(apis, 'WEATHER').map((a) => a.title)).toEqual(['Weather Forecast']);
    expect(filterApis(apis, '/forecast/daily')).toHaveLength(1);
    expect(filterApis(apis, 'orders')).toHaveLength(1);
  });

  it('requires every word to match', () => {
    expect(filterApis(apis, 'pets daily')).toHaveLength(0);
  });

  it('filters by tag', () => {
    expect(filterApis(apis, '', 'forecast').map((a) => a.title)).toEqual(['Weather Forecast']);
  });
});

describe('helpers', () => {
  it('allTags is unique and sorted', () => {
    expect(allTags(apis)).toEqual(['forecast', 'orders', 'pets']);
  });

  it('truncate cuts on a word boundary', () => {
    expect(truncate('one two three four', 9)).toBe('one two...');
    expect(truncate('short', 10)).toBe('short');
  });
});
