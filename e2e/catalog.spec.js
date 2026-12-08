import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const PAGES = ['/', '/apis/pet-store', '/import'];

// Vercel's analytics scripts only exist on Vercel, so outside it they answer 404 by design.
const EXPECTED_OFF_VERCEL = /\/_vercel\//;

function collectErrors(page) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    const source = `${message.text()} ${message.location().url}`;
    if (message.type() === 'error' && !EXPECTED_OFF_VERCEL.test(source)) errors.push(message.text());
  });
  return errors;
}

for (const path of PAGES) {
  test.describe(path, () => {
    test('loads with one heading and no errors', async ({ page }) => {
      const errors = collectErrors(page);
      const response = await page.goto(path);

      expect(response?.status()).toBe(200);
      await expect(page.getByRole('main')).toBeVisible();
      await expect(page.locator('h1')).toHaveCount(1);
      expect(errors).toEqual([]);
    });

    test('has no WCAG 2.2 A or AA violations', async ({ page }) => {
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();

      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    });
  });
}

test('search narrows the catalogue and opens an API', async ({ page }) => {
  await page.goto('/');
  const count = page.getByRole('status');
  await expect(count).toHaveText(/\d+ APIs found/);

  await page.getByLabel('Search APIs').fill('pet');
  await expect(count).toHaveText('1 API found');

  await page.getByRole('link', { name: 'Pet Store' }).click();
  await expect(page).toHaveURL(/\/apis\/pet-store$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pet Store');
});

test('a search with no match says so', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Search APIs').fill('zzz-no-such-api');
  await expect(page.getByRole('status')).toHaveText('0 APIs found');
  await expect(page.getByText('No API matches your search')).toBeVisible();
});

test('a tag filter can be switched on and off', async ({ page }) => {
  await page.goto('/');
  const filter = page.getByRole('group', { name: 'Filter by tag' });
  const all = filter.getByRole('button', { name: 'All' });
  const firstTag = filter.getByRole('button').nth(1);

  await firstTag.click();
  await expect(firstTag).toHaveAttribute('aria-pressed', 'true');
  await expect(all).toHaveAttribute('aria-pressed', 'false');

  await firstTag.click();
  await expect(all).toHaveAttribute('aria-pressed', 'true');
});

test('an unknown API answers 404', async ({ page }) => {
  const response = await page.goto('/apis/no-such-api');
  expect(response?.status()).toBe(404);
});
