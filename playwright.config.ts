import fs from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

// Configuration de l'API (API_URL, API_TOKEN) : .env, absent en CI (valeurs par défaut).
if (fs.existsSync('.env')) process.loadEnvFile('.env');

/**
 * Configuration du framework QA - automationexercise.com
 * - Projet "ui"  : tests d'interface (tests/ui)
 * - Projet "api" : tests d'API (tests/api), sans navigateur
 * Rapports : Allure (allure-results -> allure-report) + HTML Playwright.
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  timeout: 60_000,
  expect: { timeout: 10_000 },

  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['allure-playwright', { resultsDir: 'allure-results' }],
  ],

  use: {
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'ui',
      testDir: './tests/ui',
      use: { ...devices['Desktop Chrome'], baseURL: 'https://automationexercise.com' },
    },
    {
      name: 'api',
      testDir: './tests/api',
    },
  ],
});
