import { expect, test } from '@playwright/test';

test.describe('foundation smoke', () => {
  test('renders ZeroPhase landing page', async ({ page }) => {
    await page.goto('/');
    await expect(
      page.getByRole('heading', {
        name: /Turn ideas into structured development plans\./i,
      }),
    ).toBeVisible();
    await expect(page.getByText('Idea → Plan → Build').first()).toBeVisible();
    await expect(page.getByText(/Auvren/i)).toHaveCount(0);
  });

  test('health endpoint returns consistent response structure', async ({ request }) => {
    const response = await request.get('/api/health');

    // Response always includes these headers
    expect(response.headers()['x-request-id']).toBeTruthy();
    expect(response.headers()['cache-control']).toBe('no-store');

    const body = (await response.json()) as Record<string, unknown>;

    // Verify response structure (no secrets, no versions leaked)
    const status = body.status as string;
    const db = body.db as string;
    expect(['ok', 'degraded']).toContain(status);
    expect(['up', 'down']).toContain(db);

    // Status/db combination must be consistent
    if (status === 'ok' && db === 'up') {
      expect(response.status()).toBe(200);
    } else if (status === 'degraded' && db === 'down') {
      expect(response.status()).toBe(503);
    }

    // Ensure JSON stringification doesn't leak sensitive values
    expect(JSON.stringify(body)).not.toContain('password');
    expect(JSON.stringify(body)).not.toContain('secret');
    expect(JSON.stringify(body)).not.toContain('token');
  });
});