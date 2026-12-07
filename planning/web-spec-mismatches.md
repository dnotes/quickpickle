# web-spec: where meaning and behaviour differ

**Parked until the first version of the spec exists.** Each entry needs a decision then: change the word,
define it more narrowly, or add work to the library.

Everything was measured in Chromium, unless marked "(code)", which means read from the source.

## Text on the page

The new wording, `"x" should be on the page`, avoids claiming a person can see it, so the first group
below is no longer wrong. These were all measured with today's `I should see`, which uses Playwright's
definition of visible: it has a size and isn't `visibility:hidden`.

| On the page | Result | Note |
|---|---|---|
| `opacity: 0`, off-screen, covered by an overlay, white on white, far below the fold | Passes | Fine for "on the page"; it would be wrong for "I should see" |
| `visibility: hidden`, zero height, inside a closed `<details>` | Fails | Correct |
| A field's value, a placeholder | **Fails** | `getByText` doesn't look there, but a person sees them. The library needs extra work |
| An image's `alt` text | Fails | Correct: it isn't displayed |

Other tools don't agree on this either: Cypress treats `opacity: 0` as visible, and jest-dom doesn't.

## Element states

| Sentence | Today | Why it matters |
|---|---|---|
| `the "Title" heading should be enabled` | Passes | Playwright calls anything not disabled "enabled", so unlike `pressed`, the browser tool doesn't reject this one |
| `the "Nope" button should be out of the viewport`, no such button | Passes | Other states fail on a missing element |
| `the "Sliver" button should be in the viewport`, 10 of 30px showing | Passes | "In" means "at least partly in" |
| An indeterminate checkbox `should be unchecked` | Passes | `indeterminate` has no word yet |
| `I click` on an `aria-disabled` button | Fails | A real browser would fire the click |

## Finding elements

| Case | Today | Why it matters |
|---|---|---|
| A displayed button inside `aria-hidden="true"` | Not found by role | Without `includeHidden`, `should be hidden` wrongly passes for it. With it, the step correctly fails |
| `the "save" button`, `"save"` on a page saying "Unsaved changes" | Passes | Case-insensitive substring |
| `the "Save" button should not be visible`, only "Save draft" exists | **Fails** | Partial matching applies to negatives too |
| `should contain "x"` on a field | Case-sensitive | Unlike every other partial match |
| A `<th>` in a table with only a header row | Playwright finds no `columnheader` | With data rows, plain `<th>` and `scope="col"` are both found |
| `<label for>` on `<progress>` and `<meter>` | Not used for the role's name | The library has to look up labels itself |
| An iframe's contents | Not found from the main page | `"x" should be on the page` won't see text in an iframe, though a person would |
| Playwright's roles for inputs | password, date and color report `textbox`, file reports `button` | I believe ARIA in HTML defines no role for some of these, but haven't checked. The glossary has to pick one |

## Actions and values

| Case | Today | Why it matters |
|---|---|---|
| `I type` into a date field | Produces `61207-02-02` | `fill` sets it correctly |
| Reading a multi-select's value | Returns only the first selected option | `should be "Red,Blue"` needs its own implementation |
| `fill` on a read-only field | Times out | It should say why |
| Clicking, entering or checking a disabled or missing element | Times out | Correct to fail, but 22 of the spec's expected failures do so with only a timeout. Better messages would say why |
| `I scroll down` | Mouse wheel at the pointer (code) | It scrolls whatever is under the pointer, not necessarily the page |
| `the url should be "/x"` | Compares the full URL (code) | `I go to "/x"` is relative, but this isn't |
| Clipboard on `about:blank` | `navigator.clipboard` doesn't exist | It works on a fake `https://spec.test` address, so the spec's test pages need that |
| Clipboard outside Chromium | Refused with an error (code) | Only Chromium supports the permissions |

## Tool gaps

- **`busy`:** Playwright has no check for it. `getByRole(..., { busy: true })` is silently ignored, returning
  the same result for `true` and `false`, and `role=region[busy]` throws `Unknown attribute`. The library has
  to read `aria-busy` itself, which works. Testing Library's `getByRole` does have a `busy` option.
- **Accessible names:** some roles can't be named by their content, including `listitem`, `paragraph`, `navigation`, `status`, `alert`,
  `dialog` and `article`. The grammar now handles this by also matching visible text, so a real accessible name no longer gets tested
  by `the "x" alert`.

Differences between browsers are in `web-spec-browser-support.md`.
