import { test, expect } from '@fixtures';
import homeData from '@data/ui/home.json';

/**
 * Seed utilisé par les agents Playwright (planner / generator / healer) :
 * il ouvre la page d'accueil, ferme le consentement et vérifie que le site répond.
 */
test.describe('Seed', () => {
  test('seed', async ({ homePage, page }) => {
    await homePage.goto();
    await expect(page).toHaveTitle(homeData.title);
    await expect(homePage.logo).toBeVisible();
  });
});
