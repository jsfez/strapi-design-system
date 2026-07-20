import { resolve } from 'node:path';

import { defineConfig } from '@playwright/test';

// Serve the same Storybook build Chromatic picks up: `chromatic.config.json`
// sets `storybookBaseDir: "docs"` and `buildScriptName: "build"`, which is
// `docs/package.json`'s `storybook build`, so its output is `docs/storybook-static`.
const REPO_ROOT = resolve(__dirname, '..');
const STORYBOOK_STATIC = 'docs/storybook-static';

const PORT = Number(process.env.ARGOS_PORT ?? 6122);
const BASE_URL = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: '.',
  testMatch: 'stories.spec.ts',
  timeout: 120_000,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 4 : 6,
  fullyParallel: true,
  reporter: process.env.ARGOS_TOKEN || process.env.CI ? [['list'], ['@argos-ci/playwright/reporter']] : 'list',
  use: {
    baseURL: BASE_URL,
    contextOptions: { reducedMotion: 'reduce' },
    launchOptions: {
      // Subpixel (LCD) text antialiasing makes glyph edges vary between CI runs;
      // disable it so text renders deterministically.
      args: ['--disable-lcd-text', '--font-render-hinting=none'],
    },
  },
  webServer: {
    // `cwd` is pinned to the repo root: Playwright otherwise runs this from the
    // config file's own directory, where `docs/storybook-static` does not exist.
    command: `npx http-server ${STORYBOOK_STATIC} --port ${PORT} --silent`,
    cwd: REPO_ROOT,
    url: `${BASE_URL}/iframe.html`,
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
