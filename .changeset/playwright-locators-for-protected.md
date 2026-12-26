---
"@quickpickle/playwright": patch
---

`PlaywrightWorld.locatorsFor` is now protected, not private, so a subclass can
override it to give an app's own names to parts of its screen, like
`the "Index" region` or `the "Footer" menu`. Every named element and region is
found through it, so all the web-spec steps understand those names.
