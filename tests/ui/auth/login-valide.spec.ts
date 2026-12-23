import { test, expect } from '@fixtures';
import authData from '@data/ui/auth.json';
import homeData from '@data/ui/home.json';

// Le test porte sur la connexion : il démarre sans session.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Auth - Login', () => {
  test("UI-AUTH-01 connecte l'utilisateur avec des identifiants valides @ui @smoke", async ({
    page,
    homePage,
    loginPage,
    newUser,
  }) => {
    await test.step("Ouvrir la page de login depuis l'accueil", async () => {
      await homePage.goto();
      await homePage.openLogin();
      await expect(page).toHaveURL('/login');
      await expect(page).toHaveTitle(authData.loginTitle);
      await expect(loginPage.loginHeading).toBeVisible();
    });

    await test.step('Se connecter avec des identifiants valides', async () => {
      await loginPage.login(newUser.email, newUser.password);
    });

    await test.step("Vérifier que l'utilisateur est connecté", async () => {
      await expect(page).toHaveURL('/');
      await expect(page).toHaveTitle(homeData.title);
      await expect(homePage.loggedInAs).toHaveText(`${authData.loggedInAs} ${newUser.name}`);
      await expect(homePage.logoutLink).toBeVisible();
      await expect(homePage.signupLoginLink).toBeHidden();
    });
  });
});
