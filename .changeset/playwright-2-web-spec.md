---
"@quickpickle/playwright": major
---

Replace the step definitions with those of @quickpickle/web-spec, a shared language for testing the UI of any web application. The package passes all of the spec's examples in Chromium.

- Most sentences now describe an element in one way: `the "Save" button`. There's one way to say anything, so most synonyms have gone. See "Migrating to 2.0" in the README
- New steps for browser dialogs and tabs, downloads, dragging, video and audio, network conditions, positions, attributes and classes, and more element properties
- The old steps are available from `@quickpickle/playwright/actions.previous` and `/outcomes.previous`, deprecated, at a lower priority than the new ones
- Scenarios can use a browser for each person, role or device: add names with `defineParameterType({ name: 'actor', regexp: /Alice/ })`, then `a browser for Alice`, `Alice clicks the "Save" button` and `Alice should see "Saved"`. Only `I am Alice` changes which browser `I`, `the user` and passive sentences mean
- Articles are ignored in identity names, so `the laptop` and `laptop` are one identity
- Browser dialogs now stay open until a step answers them
- `should be hidden` now passes for something that isn't there. Use `a hidden "x" button should exist` to say it's there but hidden
