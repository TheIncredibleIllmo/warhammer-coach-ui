import { defineConfig, devices } from '@playwright/test'

/** Runs against the real stack: start it first with `dotnet run --project src/AppHost` in API/. */
export default defineConfig({
  testDir: 'e2e',
  use: { baseURL: process.env.UI_URL ?? 'http://localhost:5173', ...devices['Desktop Chrome'] },
})
