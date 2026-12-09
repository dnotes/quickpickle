---
"quickpickle": minor
"@quickpickle/playwright": patch
"@quickpickle/vitest-browser": patch
---

Step definitions and hooks get the world as `this`, and the new `stepStyle: 'cucumber'` config calls step definitions Cucumber-style. Built-in step libraries always use the world-first style.
