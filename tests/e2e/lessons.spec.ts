import { test, expect } from '@playwright/test';

const lessons = ['001-hello-dol', '002-values-types', '003-functions', '004-control-flow', '005-collections',
  '006-traits-constraints', '007-error-handling', '008-modules-imports', '009-verification'];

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
  await page.goto('/dol/tutorials/005-collections');
  const planned = page.locator('.dol-repl', { hasText: 'Map.new()' });
  await expect(planned).toContainText('Not in DOL yet');
  await expect(planned.getByRole('button')).toHaveCount(0);
});

test('the verification page labels each feature and links the trusted base', async ({ page }) => {
  await page.goto('/dol/tutorials/009-verification');
  await expect(page.getByRole('heading', { name: 'What DOL Can Prove', level: 1 })).toBeVisible();
  await expect(page.getByText('Reference lesson')).toBeVisible();
  // Since DOL 0.9.0, prop is checked and decide and a holds rule run; contracts don't.
  const samples = page.locator('.dol-repl');
  await expect(samples).toHaveCount(4);
  await expect(samples.getByRole('button', { name: 'Run' })).toHaveCount(3);
  const rule = page.locator('.dol-repl', { hasText: 'rule counter.in_range' });
  await rule.getByRole('button', { name: 'Run' }).click();
  await expect(rule.getByRole('status')).toContainText('3');
  await expect(page.getByText('no DOL source is proved today', { exact: false }).first()).toBeVisible();
  await expect(page.locator('a[href="https://github.com/univrs/dol/blob/main/docs/TRUSTED_BASE.md"]')).toBeVisible();
});
