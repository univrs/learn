import { test, expect } from '@playwright/test';

const lessons = ['001-hello-dol', '002-values-types', '003-functions', '004-control-flow', '005-collections',
  '006-traits-constraints', '007-error-handling', '008-modules-imports'];

for (const lesson of lessons) {
  test(`${lesson}: samples show, nothing breaks, no sideways scroll on a phone`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/dol/tutorials/${lesson}`);
    await expect(page.locator('.dol-repl').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  });
}

test('a lesson sample runs, and an edited one runs again', async ({ page }) => {
  await page.goto('/dol/tutorials/004-control-flow');
  const max = page.locator('.dol-repl').first();
  await expect(max).toContainText(/Runs in DOL \d/);
  await max.getByRole('button', { name: 'Run' }).click();
  await expect(max.getByRole('status')).toContainText('9 : i64');
  await max.getByRole('textbox').fill('max(30, 4)\n// missing its function');
  await max.getByRole('button', { name: 'Run' }).click();
  await expect(max.getByRole('status')).toContainText('Unknown function: max');
});

test('a planned sample says so and has no Run button', async ({ page }) => {
  await page.goto('/dol/tutorials/007-error-handling');
  const planned = page.locator('.dol-repl', { hasText: 'Not in DOL yet' }).first();
  await expect(planned).toContainText('Some(x)');
  await expect(planned.getByRole('button')).toHaveCount(0);
});
