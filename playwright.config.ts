import { defineConfig, devices } from '@playwright/test';

/**
 * E2E smoke suite (Playwright): ejercita en un navegador real lo que los
 * tests unitarios no pueden ver — tabs de ComponentPreview, paleta Ctrl+K,
 * toggle de tema y diálogos nativos. En local puede reusar tu Chrome ya
 * instalado con PLAYWRIGHT_USE_CHROME_CHANNEL=1 (sin descargar Chromium);
 * en CI se instala el Chromium bundled con `playwright install --with-deps`.
 */
export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://127.0.0.1:4322',
    trace: 'retain-on-failure',
    ...(process.env.PLAYWRIGHT_USE_CHROME_CHANNEL ? { channel: 'chrome' } : {}),
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    // No usar `astro preview`: en Astro 7 se demoniza y Playwright lo da por muerto.
    command: 'pnpm build && node scripts/serve-dist.mjs --port 4322 --host 127.0.0.1',
    url: 'http://127.0.0.1:4322',
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
