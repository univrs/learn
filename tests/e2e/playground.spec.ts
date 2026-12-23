import { test, expect, type Page } from '@playwright/test';

const box = (page: Page) => page.locator('.dol-repl').first();
const run = (page: Page) => box(page).getByRole('button', { name: 'Run' }).click();
const output = (page: Page) => box(page).getByRole('status');

test('Run shows the value from the real compiler, loaded on demand', async ({ page }) => {
  const wasm: string[] = [];
  page.on('request', (r) => { if (r.url().endsWith('.wasm') && r.url().includes('dol_wasm')) wasm.push(r.url()); });
  await page.goto('/dol/playground');
  await page.waitForLoadState('networkidle');
  expect(wasm).toEqual([]);

  await run(page);
  await expect(output(page)).toContainText('Hello from DOL! : string');
});

test('a box that needs an earlier function includes it', async ({ page }) => {
  await page.goto('/dol/repl/functions');
  const call = page.locator('.dol-repl', { hasText: 'Call the Function' }).first();
  await expect(call).toContainText('Included from earlier');
  await call.getByRole('button', { name: 'Run' }).click();
  await expect(call.getByRole('status')).toContainText('49 : i64');
});

test('if the compiler cannot load, the code stays and Run can be retried', async ({ page, context }) => {
  await context.route(/dol_wasm.*\.wasm/, (r) => r.abort());
  await page.goto('/dol/playground');
  await run(page);
  await expect(output(page)).toContainText('could not be loaded');
  await expect(box(page).getByRole('textbox')).toHaveValue(/Hello from DOL!/);

  await context.unroute(/dol_wasm.*\.wasm/);
  await run(page);
  await expect(output(page)).toContainText('Hello from DOL! : string');
});

test('an endless loop is stopped, and the next run works', async ({ page }) => {
  await page.goto('/dol/playground');
  const code = box(page).getByRole('textbox');
  await code.fill('fun main() -> i64 {\n  while true { }\n  return 1\n}');
  await run(page);
  await expect(output(page)).toContainText('Stopped after 5 seconds', { timeout: 15000 });
  await code.fill('6 * 7');
  await run(page);
  await expect(output(page)).toContainText('42 : i64');
});

test('the Run label is readable under the pointer, in both modes', async ({ page }) => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    await page.goto('/dol/playground');
    const button = box(page).getByRole('button', { name: 'Run' });
    await button.hover();
    await expect.poll(() => button.evaluate((el) => {
      const s = getComputedStyle(el);
      const lum = (c: string) => c.match(/[\d.]+/g)!.slice(0, 3)
        .map((v) => +v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
        .reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i], 0);
      const [a, b] = [lum(s.color), lum(s.backgroundColor)].sort((x, y) => y - x);
      return (a + 0.05) / (b + 0.05);
    }), { message: colorScheme }).toBeGreaterThan(4.5);
  }
});

test('the first example on /dol runs in the browser', async ({ page }) => {
  await page.goto('/dol');
  await expect(box(page).getByRole('textbox')).toHaveValue(/gen Message \{/);
  await expect(box(page).getByRole('textbox')).not.toHaveValue(/\bhas\b/);
  await run(page);
  await expect(output(page)).toContainText('Hello from DOL! : string');
});

test('each line number sits beside its line of code', async ({ page }) => {
  await page.goto('/dol');
  const numbers = box(page).locator('.dol-repl-line-numbers span');
  const pre = box(page).locator('.dol-repl-pre');
  const last = await numbers.last().boundingBox();
  const first = await numbers.first().boundingBox();
  const count = await numbers.count();
  const codeLine = await pre.evaluate((el) => parseFloat(getComputedStyle(el).lineHeight));
  // The last number is (count - 1) code lines below the first.
  expect(Math.abs((last!.y - first!.y) - (count - 1) * codeLine)).toBeLessThan(2);
});
