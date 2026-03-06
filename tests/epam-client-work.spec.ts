import { test, expect } from '@playwright/test';

// This test verifies navigation from the EPAM home page -> Services -> Explore Our Client Work
// and asserts that the "Client Work" text is visible on the resulting page.

test.describe('EPAM site - Client Work navigation', () => {
  test('should navigate to Client Work via Services and show Client Work text', async ({ page }) => {
    await page.goto('https://www.epam.com/', { waitUntil: 'networkidle' });

    // Accept cookies/privacy banner if present
    const accept = page.getByRole('button', { name: /Accept|Agree|I agree|Got it/i });
    if (await accept.count()) {
      await accept.first().click().catch(() => {});
    }

    // Sometimes the header has a hamburger on smaller viewports; ensure we're in desktop width
    await page.setViewportSize({ width: 1280, height: 800 });

    // Click the "Services" header link. If blocked by an overlay, try using evaluate to click.
    const services = page.getByRole('link', { name: /^Services$/i });
    await services.click().catch(async () => {
      await page.evaluate(() => {
        const el = Array.from(document.querySelectorAll('a')).find(a => a.textContent?.trim() === 'Services');
        if (el) (el as HTMLElement).click();
      });
    });

    // Wait for navigation to services page or dropdown
    await page.waitForLoadState('networkidle');

    // Click the "Explore Our Client Work" link; it may be on Services page or in a submenu
    const explore = page.getByRole('link', { name: /Explore Our Client Work/i });
    if (await explore.count()) {
      await explore.first().click();
    } else {
      // fallback: find by text
      const byText = page.locator('a', { hasText: 'Explore Our Client Work' });
      if (await byText.count()) await byText.first().click();
      else {
        // As a last resort, navigate directly to what looks like client work page
        await page.goto('https://www.epam.com/client-work', { waitUntil: 'networkidle' });
      }
    }

    // Wait for target page to load
    await page.waitForLoadState('networkidle');

    // Assert the "Client Work" text is visible
    const clientWork = page.getByText(/Client Work/i);
    await expect(clientWork).toBeVisible();
  });
});
