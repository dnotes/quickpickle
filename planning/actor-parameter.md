# `{actor}` and identities

Status: built, not committed.

## Layers

- **`quickpickle`:** `extendParameterType()`, and the `BeforeCall`/`AfterCall` hooks. It knows nothing about actors.
- **`quickpickle/identities`:** `withIdentities(World)`, the `{actor}` parameter, `I am {actor}`, and the call hooks
  that implement the rules below.
- **`@quickpickle/playwright`:** `newIdentity()` also opens a browser, except under `noBrowser`.

## Rules for step definitions

1. An `{actor}` that starts the pattern isn't passed to the function. The step runs as that identity.
2. Any other `{actor}` is passed as an identity name, without its article.
3. `I` and `the user` are the current identity's name, worked out before switching.
4. A leading actor must already have been set up in the scenario.
5. Regular expression patterns get no handling. Data tables and doc strings arrive as written.
6. A project's own transformer for `actor` must return an identity name.

## Left for later

- Whether `withIdentities` should wrap a Playwright 1.x world.
- Whether `@quickpickle/playwright` should list `quickpickle` as a peer dependency.
- A configurable start page for new browsers (not wanted for now).
