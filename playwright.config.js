// playwright.config.js
import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import { getEnvironmentConfig } from './src/config/environments.js';
dotenv.config();

const environmentConfig = getEnvironmentConfig();

// Honour a standard proxy env var when one is set (corporate networks and
// sandboxed runners route egress through a proxy). When no proxy is set,
// Playwright connects directly, as before. Never hard-code a proxy URL here.
const proxyServer =
  process.env.HTTPS_PROXY ||
  process.env.https_proxy ||
  process.env.HTTP_PROXY ||
  process.env.http_proxy;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // No explicit `workers` — Playwright defaults to half the CPU cores, so
  // the suite actually runs in parallel (the old `workers: 1` contradicted
  // `fullyParallel: true` and forced serial execution).
  reporter: [['html'], ['list'], ['json', { outputFile: 'test-results/test-results.json' }]],
  use: {
    baseURL: environmentConfig.baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 30000,
    navigationTimeout: 60000,
    ...(proxyServer ? { proxy: { server: proxyServer } } : {}),
  },
  projects: [
    {
      name: 'APITests',
      testMatch: /api\.spec\.js/,
    },
    {
      name: 'chromium',
      testIgnore: /api\.spec\.js/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      testIgnore: /api\.spec\.js/,
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      testIgnore: /api\.spec\.js/,
      use: {
        ...devices['Desktop Safari'],
        // WebKit needed this for the old SauceDemo SSL certificate. It is
        // scoped to WebKit only so TLS errors are not masked elsewhere.
        ignoreHTTPSErrors: true,
      },
    },
    {
      name: 'Mobile-Chrome',
      testIgnore: /api\.spec\.js/,
      use: { ...devices['Pixel 5'] },
    },
  ],
});
