import { test, expect } from '@fixtures';
import authData from '@data/ui/auth.json';

// Le test porte sur la connexion : il démarre sans session.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Auth - Déconnexion', () => {
  test("UI-AUTH-03 déconnecte l'utilisateur et le ramène à la page de login @ui @smoke", async ({
    page,
    homePage,
    loginPage,
    newUser,
  }) => {
    await test.step('Se connecter', async () => {
      await loginPage.goto();
      await loginPage.login(newUser.email, newUser.password);
      await expect(homePage.loggedInAs).toBeVisible();
    });

    await test.step('Se déconnecter', async () => {
      await homePage.logout();
      await expect(page).toHaveURL('/login');
      await expect(page).toHaveTitle(authData.loginTitle);
      await expect(loginPage.loginHeading).toBeVisible();
      await expect(loginPage.emailInput).toHaveValue('');
      await expect(loginPage.passwordInput).toHaveValue('');
      await expect(loginPage.signupLoginLink).toBeVisible();
      await expect(loginPage.loggedInAs).toBeHidden();
      await expect(loginPage.logoutLink).toBeHidden();
    });

    await test.step("Vérifier que l'accueil est affiché déconnecté", async () => {
      await homePage.goto();
      await expect(homePage.signupLoginLink).toBeVisible();
      await expect(homePage.loggedInAs).toBeHidden();
    });
  });
});
