import { defineConfig } from 'vitest/config'
import { quickpickle } from 'quickpickle'

// gherkinspec's spec is a GherkinSpec (spec/_gherkinspec.yml), run by QuickPickle: each scenario
// once in each of its layers. Its @cli scenarios run the built command, so `pnpm build` first.
// Its @html scenarios open the web page in Playwright's Chromium; the others don't open a browser.
export default defineConfig({
  plugins: [quickpickle({
    gherkinspec: 'spec/_gherkinspec.yml',
    stepTimeout: 20000,
    // Sizes and themes aren't layers: a scenario tagged with several runs once in each. "tablet" is
    // wide enough for the Sidebar, but leaves the page beside it narrow.
    explodeTags: [
      ['@mobile', '@tablet', '@desktop', '@widescreen'], 
      ['@js', '@nojs', '@widescreen', '@tablet'],
      ['@light', '@dark'],
    ],
    worldConfig: {
      noBrowserTags: ['@api', '@cli', '@markdown'],
      defaultBrowserSize: 'desktop',
      // Screenshots of the manual, beside the spec, where its descriptions can show them. The @visual
      // scenarios take and compare them only in Playwright's Docker image (`pnpm test:visual`).
      screenshotDir: 'spec/screenshots',
      browserSizes: { mobile: '480x800', tablet: '1100x800', desktop: '1440x900', widescreen: '2560x1440' },
    },
  })],
  test: {
    include: ['spec/features/**/*.feature'],
    setupFiles: [
      '@quickpickle/playwright/world',
      '@quickpickle/playwright/actions',
      '@quickpickle/playwright/outcomes',
      'spec/support/steps.ts',
    ],
  },
})
