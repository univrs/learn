import { test, expect } from '@playwright/test';

test('the path lists eight stages, and the menu leads to it', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('navigation').getByRole('link', { name: 'Learn' }).first().click();
  await expect(page).toHaveURL(/\/path$/);
  await expect(page.locator('ol > li.card')).toHaveCount(8);
  await expect(page.locator('#rules-that-hold')).toContainText('Roadmap phase 1');
});

test('Speak DOL runs in the path order, and a read lesson gets a tick', async ({ page }) => {
  await page.goto('/path/speak-dol/002-values-types');
  await expect(page.locator('.dol-repl').first()).toBeVisible();
  await expect(page.getByRole('link', { name: /Traits and Constraints/ })).toHaveAttribute('href', '/path/speak-dol/006-traits-constraints');
  await page.getByRole('link', { name: /Traits and Constraints/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Traits and Constraints');
  await page.goto('/path');
  await expect(page.locator('#speak-dol').getByLabel('read')).toHaveCount(2);
});

test('the last lesson of a stage leads to the next stage', async ({ page }) => {
  await page.goto('/path/speak-dol/008-modules-imports');
  await expect(page.locator('a[rel="next"]')).toHaveAttribute('href', '/path#build-a-world');
});

for (const width of [390, 1280]) {
  test(`no sideways scroll at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const url of ['/path', '/path/speak-dol/001-hello-dol']) {
      await page.goto(url);
      await page.waitForLoadState('networkidle');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), url).toBe(true);
    }
  });
}

test('Build a world is open, and its lessons show the template code', async ({ page }) => {
  await page.goto('/path');
  await expect(page.locator('#build-a-world')).toContainText('Open');
  await page.locator('#build-a-world').getByRole('link', { name: 'Your First World' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your First World');
  await expect(page.locator('pre').filter({ hasText: 'sex fun step()' })).toBeVisible();
  await expect(page.locator('a[rel="next"]')).toHaveAttribute('href', '/path/build-a-world/02-change-and-test');
});

test('Publish and run on the mesh is open, and says which lessons need an account', async ({ page }) => {
  await page.goto('/path');
  const stage = page.locator('#publish');
  await expect(stage).toContainText('Open');
  await expect(stage).toContainText('need no account');
  await stage.getByRole('link', { name: 'Fetch a World from the Mesh' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fetch a World from the Mesh');
  await expect(page.getByRole('link', { name: 'hello-dol on vudo.univrs.io' })).toHaveAttribute('href', /\/play\/[0-9a-f]{64}\/hello-dol@0\.2\.0$/);
});

test('Make it yours is open, and links the share page of the seed it grows', async ({ page }) => {
  await page.goto('/path');
  await expect(page.locator('#make-it-yours')).toContainText('Open');
  await page.locator('#make-it-yours').getByRole('link', { name: 'Grow a Spirit Yourself' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Grow a Spirit Yourself');
  await expect(page.getByRole('link', { name: 'the share page for that seed' })).toHaveAttribute('href', /imagine\.univrs\.io\/spirit\/d6e4dcb9[0-9a-f]{56}$/);
  await expect(page.locator('a[rel="next"]')).toHaveCount(0);
});

test('old lesson addresses land on the path; reference lessons stay and lead back', async ({ page }) => {
  await page.goto('/dol/tutorials/003-functions');
  await expect(page).toHaveURL(/\/path\/speak-dol\/003-functions$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Functions');
  await page.goto('/dol/tutorials/007-error-handling');
  await expect(page).toHaveURL(/\/dol\/tutorials\/007-error-handling$/);
  await expect(page.locator('a[rel="next"]')).toHaveAttribute('href', '/path#speak-dol');
  await page.goto('/dol/learn');
  await expect(page.locator('a[href="/dol/tutorials/001-hello-dol"]')).toHaveCount(0);
});
