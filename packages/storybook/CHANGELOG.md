# @quickpickle/storybook

## 0.1.0

### Minor Changes

- 63633cb: Initial testing release of Quickpickle Storybook

### Patch Changes

- c4fcc82: Relative imports end in `.js`, so the published types resolve under `moduleResolution: "node16"` / `"nodenext"`, as quickpickle's do since #63. Before this, types imported between the package's own files, such as `ScreenshotSetting` in the world config, fell back to `any`.
- Updated dependencies [59f607c]
- Updated dependencies [8a57548]
- Updated dependencies [ba932d7]
- Updated dependencies [75a635b]
- Updated dependencies [4f86442]
- Updated dependencies [3ecfa51]
- Updated dependencies [ec7c245]
- Updated dependencies [3d6ac4a]
- Updated dependencies [4e79cbe]
- Updated dependencies [4f77adb]
- Updated dependencies [633ec90]
  - quickpickle@1.12.0
