---
"quickpickle": minor
---

- Add `BeforeCall` and `AfterCall` hooks, for step libraries: they run around the call to a step definition, and `BeforeCall` can change its arguments.
- Add `quickpickle/identities`: `withIdentities()` gives a world identities, and steps the `{actor}` parameter. A step whose pattern starts with `{actor}` runs as that actor, and isn't passed the name.
