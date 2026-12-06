---
"@quickpickle/playwright": minor
---

Playwright is now a peer dependency, so @quickpickle/playwright uses your project's own copy of Playwright
instead of installing its own (which could mean a second Playwright, with its own browser downloads).

- `playwright` and `@playwright/test` (^1.58.2) are peer dependencies. npm 7+ and pnpm install them
  automatically if they're missing; with Yarn or older npm, add them to your project.
- `vitest` is now declared as a peer dependency, as it is for quickpickle.
- `vite` is no longer installed as a dependency; it was only used to test this package.
