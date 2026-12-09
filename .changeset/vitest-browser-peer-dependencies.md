---
"@quickpickle/vitest-browser": patch
---

Dependencies are now declared properly:

- `vitest` and `@vitest/browser` (^2.1.0 || ^3.0.0) are peer dependencies, so the package uses your
  project's own copies; `react` (>=18) is an optional peer dependency, needed only for React components.
- `lodash` and `lodash-es`, which the package already used, are now listed as dependencies.

**The future of this package is under discussion in [#70](https://github.com/dnotes/quickpickle/issues/70).**
If you use @quickpickle/vitest-browser, or have tried it, please say what you use it for and what you need from it.
