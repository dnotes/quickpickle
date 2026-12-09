---
"@quickpickle/playwright": major
---

`quickpickle` is now a peer dependency, so your steps, your hooks and this library all share one copy of it.
With two copies, the step that switches actors would register with the wrong one, and steps would quietly
run as the current actor. npm 7+ and pnpm install it automatically if it's missing; with Yarn or older npm,
add `quickpickle` to your project.
