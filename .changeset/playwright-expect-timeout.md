---
"@quickpickle/playwright": patch
---

Built-in assertions now use the world's `defaultTimeout` instead of Playwright's 5-second default. Custom steps can use `world.expect` for the same behaviour.
