# Testing a new step

What to do when a step goes into the grammar, or when the steps change in a way that affects many of them. Each check catches something the others can't.

## For every new step

1. **Add the sentence to `GRAMMAR.md`,** with any new words in `parameter-types.json`. Check it doesn't overlap another pattern. `pnpm test` in `packages/web-spec` fails on an overlap only if a test names it, so try some sentences.
2. **Add an ordinary example that shows it working.** It has to show what the step did: `I click` needs the page to say it was clicked, not just the button still being there.
3. **If it checks something, add a `@fails` example for each way of saying it:** `should` and `should not`, and each value of `{elementProperty}`. `pnpm lint` requires these.
4. **Make the failure specific.** A `@fails` example passes on any error. Build the page so that the likely bug passes: put the attribute on another element, make the first of two disabled and check the second.
5. **If a browser dialog is open, answer it after the step that should fail.** Otherwise the dialog being left open fails the scenario by itself, and the step is never really tested.
6. **Don't rely on timing the spec can't control.** `autofocus` lands after the page loads, so use `I focus`. Checks that wait or retry can hide a step that did nothing: to show a wait really waited, have the page report the time when something is clicked.

## Checks to run

| Command | Where | What it shows | Time |
|---|---|---|---|
| `pnpm lint` | `packages/web-spec` | Every pattern works, and every check fails both ways | Seconds |
| `pnpm test` | `packages/web-spec` | The lint, the reports, and that a library doing nothing fails exactly the `@fails` examples | About 15s |
| `pnpm test:spec` | `packages/playwright` | The library passes the spec | About 1.5 min |
| `pnpm exec vitest --run --config vite.audit.config.ts` | `packages/playwright` | With `@fails` off, the real error behind each one. Read the ones you added | About 1.5 min |
| `pnpm test:mutation --only "<part of the sentence>"` | `packages/playwright` | Whether the spec notices when this step is broken | Seconds to minutes |
| `pnpm test:mutation --fresh` | `packages/playwright` | The same, for every step. Run this before a release, or after a change to many steps | Over an hour, not timed since the spec grew |

`pnpm test:mutation` carries on where it stopped, so use `--fresh` to start again after changing the spec. It exits with an error if anything survives that isn't listed as accepted in `tests/mutation/run.mjs`.

## When a new kind of parameter arrives

The mutants in `tests/mutation/run.mjs` are written per parameter type, so a new one gets only the basic breaks until someone adds its own. Ask what the likely wrong behaviour is, then add a break for it.

## Browsers

See "Browsers" in `GRAMMAR.md`. A new step has to fit these:

- **An Action names its browser,** as `{browser} verb(s) ...`. The lint requires an example in another browser, which `browser-context.feature.md` holds. It should show the effect in that browser and not in `I`. An Action that doesn't name a browser has to be documented in `GRAMMAR.md`.
- **An Outcome is passive,** and about the current browser. Only `{browser} {should} see` names one.
- **A sentence saying how things are applies to every browser,** using `world.forEveryIdentity`, so that browsers opened later get it too. Add an example for each of those.
- **Anything recorded belongs to one browser:** put it on the browser's state, like dialogs and downloads.

## What none of this does

- It doesn't stop a library cheating on purpose: a step can read the `@fails` tag.
- It only runs in Chromium. See `web-spec-browser-support.md`.
- A break that's caught doesn't mean a step is right, only that the spec would notice that particular break.
