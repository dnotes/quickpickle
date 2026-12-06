---
"@quickpickle/playwright": minor
---

New steps `I am looking at the {string} {word}` and `I am looking at the full page` scope all steps (and `world.page` in custom steps) to one region of the page; `world.fullPage` is the unscoped page.
