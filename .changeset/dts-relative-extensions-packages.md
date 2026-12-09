---
"@quickpickle/playwright": patch
"@quickpickle/storybook": patch
---

Relative imports end in `.js`, so the published types resolve under `moduleResolution: "node16"` / `"nodenext"`, as quickpickle's do since #63. Before this, types imported between the package's own files, such as `ScreenshotSetting` in the world config, fell back to `any`.
