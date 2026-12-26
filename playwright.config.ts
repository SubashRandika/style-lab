import { defineConfig, devices } from '@playwright/test'

const port = 3217

export default defineConfig({
  testDir: 'tests',
  testMatch: '*.spec.ts',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  // Some tests visit every screen, which is slow on a busy machine. No test measures speed by this.
  timeout: 60_000,
  // In CI, failures also appear as notes on the run, which can be read without signing in.
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  use: { baseURL: `http://localhost:${port}`, trace: 'retain-on-failure' },
  webServer: { command: `npm run start -- -p ${port}`, port, reuseExistingServer: false },
  projects: [
    { name: 'chromium', use: devices['Desktop Chrome'] },
    { name: 'firefox', use: devices['Desktop Firefox'] },
    // Windows Smart App Control blocks the WebKit build on the main development machine (K-01).
    ...(process.env.CI ? [{ name: 'webkit', use: devices['Desktop Safari'] }] : []),
  ],
})
