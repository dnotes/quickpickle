---
"quickpickle": minor
---

The default `stepTimeout` is now 5000ms instead of 3000ms, the same as Cucumber.js, so that a slow step can report its own error first. So that this can work, the plugin now sets Vitest's `testTimeout` to 30000ms, unless a project has set its own, because Vitest's default of 5000ms would otherwise end the test first.
