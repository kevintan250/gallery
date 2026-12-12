import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests/browser',
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  workers: 2,
  use: {
    baseURL: 'http://127.0.0.1:4327',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'yarn preview --ignore-lock --host 127.0.0.1 --port 4327',
    url: 'http://127.0.0.1:4327/gallery/',
    reuseExistingServer: false,
  },
})
