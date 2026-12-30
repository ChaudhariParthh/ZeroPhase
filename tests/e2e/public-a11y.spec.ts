import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const PUBLIC_ROUTES = ['/', '/workflow', '/privacy', '/terms'] as const;
const VIEWPORTS = [
  { width: 375, height: 812 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
] as const;

test.describe('P03 public pages a11y & responsive', () => {
  for (const route of PUBLIC_ROUTES) {
    test(`axe WCAG 2.2 AA clean on ${route} (dark & light)`, async ({ page }) => {
      await page.goto(route);

      const darkResults = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
        .analyze();
      expect(
        darkResults.violations.filter(
          v => v.impact === 'critical' || v.impact === 'serious',
        ),
      ).toEqual([]);

      await page.evaluate(() => {
        document.documentElement.setAttribute('data-theme', 'light');
      });
      const lightResults = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
        .analyze();
      expect(
        lightResults.violations.filter(
          v => v.impact === 'critical' || v.impact === 'serious',
        ),
      ).toEqual([]);
    });
  }

  test('landing page has zero horizontal overflow across responsive viewports', async ({
    page,
  }) => {
    for (const vp of VIEWPORTS) {
      await page.setViewportSize(vp);
      await page.goto('/');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflow, `horizontal overflow at ${vp.width}x${vp.height}`).toBe(false);
    }
  });

  test('interactive Product in Action tabs switch and support reduced motion', async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', err => pageErrors.push(err.message));

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');

    const promptsTab = page.getByRole('tab', { name: 'Coding prompts' });
    await promptsTab.click();
    await expect(promptsTab).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByText('Target Agent: Cursor')).toBeVisible();
    await expect(page.getByRole('button', { name: /Copy prompt/i })).toBeVisible();

    const heroOpacity = await page
      .locator('.zp-hero-block')
      .first()
      .evaluate(el => getComputedStyle(el).opacity);
    expect(heroOpacity).toBe('1');
    expect(pageErrors).toEqual([]);
  });
});
