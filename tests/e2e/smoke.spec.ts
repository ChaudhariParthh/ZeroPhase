import { expect, test } from '@playwright/test';

test.describe('foundation smoke', () => {
  test('renders home placeholder page', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'ZeroPhase' })).toBeVisible();
    await expect(page.getByText('Idea → Plan → Build')).toBeVisible();
  });

  test('health endpoint returns ok stub without sensitive config', async ({ request }) => {
    const response = await request.get('/api/health');
    expect(response.status()).toBe(200);
    expect(response.headers()['x-request-id']).toBeTruthy();
    expect(response.headers()['cache-control']).toBe('no-store');

    const body = (await response.json()) as Record<string, unknown>;
    expect(body).toEqual({ status: 'ok', db: 'stub' });
  });
});
