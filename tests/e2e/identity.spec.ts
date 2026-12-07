import { test, expect, Page } from '@playwright/test';

// Identity track (RFC 0005): MDX lessons in content/tutorials/identity + slide deck.
const lessons = [
  { path: '/tutorials/identity', heading: 'The Seed of Identity' },
  { path: '/tutorials/identity/001-why-identity', heading: 'Why Identity' },
  { path: '/tutorials/identity/002-sign-in', heading: 'How Sign-in Works' },
  { path: '/tutorials/identity/003-spirit-born', heading: 'Your Spirit Is Born' },
  { path: '/tutorials/identity/004-road-ahead', heading: 'The Road Ahead' },
];

// Widest right edge of any element that is not inside a horizontally scrollable box.
async function overflowRight(page: Page, root: string) {
  return page.evaluate((sel) => {
    let max = 0;
    document.querySelectorAll(`${sel} *`).forEach((el) => {
      if (el.closest('pre, .overflow-x-auto')) return;
      max = Math.max(max, el.getBoundingClientRect().right);
    });
    return max;
  }, root);
}

test.describe('Identity track', () => {
  for (const { path, heading } of lessons) {
    test(`${path} renders its MDX content`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
      expect(errors).toHaveLength(0);
    });

    test(`${path} fits a 375px viewport`, async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
      expect(await overflowRight(page, 'article')).toBeLessThanOrEqual(376);
    });
  }

  test('lesson 3 shows the RFC 0005 Appendix A vectors', async ({ page }) => {
    await page.goto('/tutorials/identity/003-spirit-born');
    for (const hex of [
      '1c829a696a4b14213bbaa130b6df078ea6dcf7ac6b90793afee104540aabfbd6',
      'ba618fd50653948a122cfdbbcbad710ec26de467c3279725f92f9362aafd8230',
      '1337e753ac76f5ca60069a8f1c33a2796aa4d191cdd3518d68bc07169b1cd26c',
    ]) {
      await expect(page.getByText(hex).first()).toBeVisible();
    }
  });

  // RFC 0005 0.1.3 / imagine #15: Phase 1b is live. No page may still call it unbuilt.
  test('Phase 1b is described as live, never as unbuilt', async ({ page }) => {
    await page.goto('/tutorials/identity');
    await expect(page.getByText(/Phases 0, 1a and 1b are live/)).toBeVisible();
    for (const path of ['/tutorials/identity', '/tutorials/identity/002-sign-in', '/tutorials/identity/004-road-ahead']) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const text = await page.locator('article').innerText();
      expect(text, path).not.toMatch(/Phase 1b is not built|1b and everything after it are not built|account deletion is not built|No self-service account deletion/i);
    }
  });

  // RFC 0005 §10.2 (Phase 4): until signed name records exist, an author can rebind name@version.
  test('lesson 4 does not claim name@version is already immutable', async ({ page }) => {
    await page.goto('/tutorials/identity/004-road-ahead');
    await expect(page.getByRole('heading', { level: 1, name: 'The Road Ahead' })).toBeVisible();
    const text = await page.locator('article').innerText();
    expect(text).not.toMatch(/already refuses a name record/);
    expect(text).toMatch(/nothing yet stops an author from binding one `?name@version`? to two different/i);
  });

  test('unknown lesson slug redirects to the track overview', async ({ page }) => {
    await page.goto('/tutorials/identity/999-nope');
    await expect(page).toHaveURL(/\/tutorials\/identity$/);
  });
});

test.describe('Identity community slides', () => {
  test('renders 12 slides and moves with the keyboard', async ({ page }) => {
    await page.goto('/tutorials/identity/present');
    const slides = page.getByTestId('identity-deck').locator('section');
    await expect(slides).toHaveCount(12);
    await expect(page.getByRole('heading', { name: 'The Seed of Identity' })).toBeInViewport();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('heading', { name: /Spirits are verifiable/ })).toBeInViewport();
  });

  test('speaker notes toggle with N', async ({ page }) => {
    await page.goto('/tutorials/identity/present');
    await expect(page.getByText(/^Notes:/)).toHaveCount(0);
    await page.keyboard.press('n');
    await expect(page.getByText(/^Notes:/).first()).toBeVisible();
  });

  test('slides fit a 375px viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/tutorials/identity/present');
    await expect(page.getByRole('heading', { name: 'The Seed of Identity' })).toBeVisible();
    expect(await overflowRight(page, '[data-testid="identity-deck"]')).toBeLessThanOrEqual(376);
  });
});
