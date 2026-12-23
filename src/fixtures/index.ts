import { test as base, expect } from '@playwright/test';
import { HomePage } from '../pages/home/HomePage';
import { LoginPage } from '../pages/auth/LoginPage';
import { ApiClient } from '../api/ApiClient';
import { generateUser, User } from '../generators/userGenerator';
import accountData from '@data/api/account.json';

/**
 * Point d'entrée unique des tests : `import { test, expect } from '@fixtures';`
 * Chaque nouveau Page Object est déclaré ici comme fixture.
 */
type Pages = {
  homePage: HomePage;
  loginPage: LoginPage;
};

type Clients = {
  api: ApiClient;
};

type Data = {
  newUser: User;
};

export const test = base.extend<Pages & Clients & Data>({
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  // Contexte propre à l'API : URL et token viennent de .env, pas du baseURL de l'UI.
  api: async ({ playwright }, use) => {
    const { API_URL, API_TOKEN } = process.env;
    const request = await playwright.request.newContext({
      baseURL: `${API_URL || 'https://automationexercise.com/api'}/`,
      extraHTTPHeaders: API_TOKEN ? { Authorization: `Bearer ${API_TOKEN}` } : {},
    });
    await use(new ApiClient(request));
    await request.dispose();
  },
  // Compte propre au test : créé par l'API avant, supprimé après (même si le test échoue).
  newUser: async ({ api }, use) => {
    const user = generateUser();
    const created = await api.post(accountData.endpoints.createAccount, user);
    expect(created.body.responseCode).toBe(accountData.codes.created);

    await use(user);

    const { email, password } = user;
    const deleted = await api.delete(accountData.endpoints.deleteAccount, { email, password });
    expect(deleted.body.responseCode).toBe(accountData.codes.deleted);
  },
});

export { expect };
