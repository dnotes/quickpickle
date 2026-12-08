# web-spec: where meaning and behaviour differ

Re-measured against `@quickpickle/playwright` 2.0 on 2026-12-08, in Chromium, with the spec's own test pages. Each entry has a recommendation. **Done 2026-12-08:** the first two tables are implemented, and "Keep, and document" is in "What the words don't promise" in `GRAMMAR.md`. "(code)" means read from the source, not measured.

## Worth changing before publishing

These change what a sentence means, so they're harder to change later.

| Sentence | What happens | Recommendation |
|---|---|---|
| `the url should be "/x"` after `I go to "/x"` | **Fails:** it compares the full address, `https://spec.test/x` | **Change.** A value starting with `/` is compared with the path, query and fragment. `I go to` already works that way, so the two should agree. `contain` still works on the whole address |
| An indeterminate checkbox `should be unchecked` | **Passes,** and `should be checked` fails | **Change.** It's a third state, and the spec has a word for it, so it should be neither. `should be indeterminate` is what's true |
| A multi-select `should be "Red,Blue"` | **Fails:** the value is just `Red`, the first one | **Change.** Compare all the selected options, joined with commas, which is how `I enter` takes them. This is a bug |
| `the "x" button should be clickable` with several | Only looks at the first | **Change.** See `web-spec-several-elements.md` |

## Better errors

Correct to fail, but the message doesn't say why. These can be improved at any time, since they don't change what passes.

| Sentence | Today's message | Recommendation |
|---|---|---|
| `I enter "x"` in a read-only field | `locator.fill: Timeout exceeded` | Say that it's read-only |
| `I click` on a disabled button | `locator.click: Timeout exceeded` | Say that it's disabled |
| `I click` on an `aria-disabled` button | The same. A real browser would fire the click | Keep failing, since the page says not to use it, and say so |
| Several matches | `strict mode violation`, or `it was null` | See `web-spec-several-elements.md` |

## Keep, and document

These are decisions rather than bugs, but people will be surprised by them, so each needs a line in the docs.

| Sentence | What happens | Why keep it |
|---|---|---|
| `"x" should be on the page`, `I should see "x"`, when faded out, off-screen, covered, white on white or far below the fold | Passes | It's what the grammar says: on the page isn't the same as a person seeing it |
| The same, in `visibility: hidden`, zero height or a closed `<details>` | Fails | Correct |
| The same, for a field's value or a placeholder | Fails | A person can see it, but it isn't text. Use `the "x" input should be "y"` |
| The same, for an image's `alt` | Fails | Correct: it isn't displayed |
| The same, for text in an iframe | Fails | Use `I look at the "x" iframe` first |
| `the "T" heading should be enabled` | Passes, and `should be disabled` fails | Playwright calls anything not disabled "enabled". It's harmless, and rejecting it means knowing which roles can be disabled |
| `the "Nope" button should be out of the viewport`, no such button | Passes | The same rule as `should be hidden`: it's the opposite of `in the viewport`, which fails. `should not be in the viewport` matches. This is a negative check that can pass with nothing there: see #449126 |
| `in the viewport`, with only part showing | Passes | "In" means at least partly in |
| A button inside `aria-hidden="true"` | `visible` and `exist` pass, `hidden` fails, and `I click` can't find it | Inconsistent, but counting hidden elements for actions would make a hidden "Save" and a visible "Save" into several matches, which is much worse. Use the `element` word |
| `I should see "save"` on a page saying "Unsaved changes" | Passes | Names and text match partially and ignore case. That's the rule |
| `the "Save" button should not be visible` or `should not exist`, with only "Save draft" | Fails | Also the partial rule. It fails safely, in the direction of a test failing when it shouldn't, not passing when it shouldn't |
| `should contain "ann"`, for "Ann", in a field or in text | Fails | **Now consistent:** comparing always respects case. Finding ignores it. The old difference between fields and text is gone |
| `the "Name" columnheader` in a table with only a header row | Not found | A Playwright limit. With data rows it works |
| Password, date and color inputs as `textbox`, file as `button` | All pass | How Playwright reports them. The `input` word finds all of them, and the docs should suggest it |
| `I type` into a date field | Produces `40102-02-02` | `I type` is raw keystrokes. `I enter` sets it correctly |
| `I scroll down` with the pointer over a scrolling box | Scrolls the box, not the page | It's what a real mouse wheel does |

## Fixed since this list was written

| Sentence | Now |
|---|---|
| `<label for>` on `<progress>` and `<meter>` | Found |
| `busy` | Works, by reading `aria-busy` |
| `the "Saved" alert`, for roles that can't be named by their content | Found by its text, and by an `aria-label` if it has one |

## Not re-measured

| Case | Why |
|---|---|
| The clipboard on `about:blank`: `navigator.clipboard` doesn't exist | The spec's test pages can't reach `about:blank`. The docs and adapter already allow for it |
| The clipboard outside Chromium: refused with an error (code) | Running the spec in Firefox and WebKit will measure it. See `web-spec-browser-support.md` |
