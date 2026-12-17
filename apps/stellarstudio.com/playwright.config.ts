import { defineConfig, devices } from '@playwright/test'

const privacyReviewed = process.env.PRIVACY_POLICY_REVIEWED === 'true'

export default defineConfig({
  testDir: 'e2e',
  ...(privacyReviewed ? { grep: /@privacy-on/ } : { grepInvert: /@privacy-on/ }),
  use: { baseURL: 'http://localhost:3200' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: 'pnpm exec next build && pnpm exec next start -p 3200',
    env: { NEXT_DIST_DIR: '.next-e2e' },
    url: 'http://localhost:3200',
    timeout: 300_000,
    reuseExistingServer: false,
  },
})
