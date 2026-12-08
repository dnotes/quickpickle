---
"quickpickle": patch
---

Fixed the published type declarations under `moduleResolution` `node16`/`nodenext`: relative imports in the source now carry `.js` extensions, so the emitted `.d.ts` files resolve and `Before`, `setWorldConstructor` etc. are no longer `any`.
