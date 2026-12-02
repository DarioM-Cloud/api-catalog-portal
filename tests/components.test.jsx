import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { afterEach, describe, expect, it, vi } from 'vitest';

import ApiDetail from '../components/ApiDetail';
import Catalog from '../components/Catalog';

vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }) => <a href={href} {...rest}>{children}</a>,
}));

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

const apis = [
  { slug: 'pet-store', source: 'built-in', title: 'Pet Store', version: '1.0', description: 'Pets',
    specVersion: 'OpenAPI 3.0.3', servers: ['https://pets.example.com'], tags: ['pets'],
    endpoints: [{ method: 'GET', path: '/pets', summary: 'List pets', tags: ['pets'], deprecated: false },
      { method: 'DELETE', path: '/pets/{id}', summary: '', tags: ['pets'], deprecated: true }] },
  { slug: 'weather', source: 'built-in', title: 'Weather', version: '2.0', description: 'Forecasts',
    specVersion: 'OpenAPI 3.1.0', servers: [], tags: ['forecast'],
    endpoints: [{ method: 'GET', path: '/forecast', summary: 'Forecast', tags: ['forecast'], deprecated: false }] },
];

// jsdom cannot compute colours or layout, so contrast is checked in the browser instead.
async function axeViolations(container) {
  const result = await axe.run(container, {
    rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
  });
  return result.violations.map((v) => `${v.id}: ${v.help}`);
}

describe('Catalog', () => {
  it('has no detectable accessibility violations', async () => {
    const { container } = render(<Catalog apis={apis} />);
    expect(await axeViolations(container)).toEqual([]);
  });

  it('filters by search text and announces the count', () => {
    render(<Catalog apis={apis} />);
    expect(screen.getByRole('status')).toHaveTextContent('2 APIs found');
    fireEvent.change(screen.getByLabelText('Search APIs'), { target: { value: 'forecast' } });
    expect(screen.getByRole('status')).toHaveTextContent('1 API found');
    expect(screen.queryByText('Pet Store')).toBeNull();
  });

  it('tag buttons are toggle buttons with aria-pressed', () => {
    render(<Catalog apis={apis} />);
    const pets = screen.getByRole('button', { name: 'pets' });
    expect(pets).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(pets);
    expect(pets).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('1 API found');
  });

  it('shows APIs imported in this browser', () => {
    const imported = { ...apis[1], slug: 'local-mine', source: 'imported', title: 'My API' };
    window.localStorage.setItem('api-catalog:imported', JSON.stringify([imported]));
    render(<Catalog apis={apis} />);
    expect(screen.getByRole('link', { name: 'My API' })).toHaveAttribute('href', '/my-apis/local-mine');
  });

  it('explains an empty result', () => {
    render(<Catalog apis={apis} />);
    fireEvent.change(screen.getByLabelText('Search APIs'), { target: { value: 'zzz' } });
    expect(screen.getByText(/No API matches your search/)).toBeInTheDocument();
  });
});

describe('ApiDetail', () => {
  it('has no detectable accessibility violations', async () => {
    const { container } = render(<ApiDetail api={apis[0]} />);
    expect(await axeViolations(container)).toEqual([]);
  });

  it('lists endpoints with method, path and deprecated marker', () => {
    render(<ApiDetail api={apis[0]} />);
    expect(screen.getByRole('heading', { level: 1, name: 'Pet Store' })).toBeInTheDocument();
    expect(screen.getAllByRole('row')).toHaveLength(3);
    expect(screen.getByText('Deprecated')).toBeInTheDocument();
    expect(screen.getByText('No summary')).toBeInTheDocument();
  });

  it('copies a curl command and announces it', async () => {
    const writeText = vi.fn().mockResolvedValue();
    Object.assign(navigator, { clipboard: { writeText } });
    render(<ApiDetail api={apis[0]} />);
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Copy curl command for GET /pets' }));
    });
    expect(writeText).toHaveBeenCalledWith('curl -X GET "https://pets.example.com/pets"');
    expect(screen.getByRole('status')).toHaveTextContent('Copied the curl command for GET /pets');
  });

  it('says when no server is declared', () => {
    render(<ApiDetail api={apis[1]} />);
    expect(screen.getByText('No server is declared in the document.')).toBeInTheDocument();
  });
});
