# web-spec: what each step does when several elements match

Measured against `@quickpickle/playwright` 2.0 in Chromium on 2026-12-08, with two elements matching and neither a better match than the other. `a`, `an` and `the` make no difference.

## Summary

The steps already fall into three meanings, with one exception that looked like a bug. **Done 2026-12-08:** the exception is fixed, the error is clearer, and the meanings are in `GRAMMAR.md` and tested in `spec/verbs/several-elements.feature.md`.

| Meaning | Question it answers | Passes when | `should not` passes when |
|---|---|---|---|
| **1. Is there one?** | Can this be found at all? | At least one matches | None match |
| **2. That one** | Asking about, or doing something to, one thing | Exactly one matches, and it's so | Exactly one matches, and it's not so |
| **3. Where to look** | Limiting other steps | Looks inside all the matches | |

For meaning 2, several matches fail **both** `should` and `should not`. That's the right result: the sentence doesn't say which one you mean.

## 1. Is there one?

| Step | With 2 matches |
|---|---|
| `the "x" button should exist` | Passes |
| `a hidden "x" button should exist` | Passes if one is hidden |
| `the "x" button should be on the page`, `I should see the "x" button` | Passes |
| `"x" should be on the page`, `I should see "x"` | Passes |
| `the "x" button should be visible` | Passes if either is visible. `should not` passes only if neither is |
| `the "x" button should be hidden` | Passes only if neither is visible. It's the exact opposite of `visible` |
| `"x" should be in the "y" region`, `the "x" button should be in the "y" region` | Passes if it's in either region |
| `I wait for the "x" button to exist`, `to be visible`, `I wait for "x" to be visible` | Passes |
| `I wait for the "x" button to not exist` | Fails until none match |

## 2. That one

All of these fail with several matches.

| Group | Steps |
|---|---|
| Other properties | `enabled`, `disabled`, `editable`, `readonly`, `required`, `optional`, `valid`, `invalid`, `empty`, `checked`, `unchecked`, `indeterminate`, `selected`, `unselected`, `current`, `pressed`, `unpressed`, `expanded`, `collapsed`, `modal`, `busy`, `open`, `closed`, `playing`, `paused`, `ended`, `muted`, `unmuted`, `focused`, `unfocused`, `in the viewport`, `out of the viewport` (13 of these were measured directly, and the rest share the same code) |
| Comparing | `the "x" button should be/contain/start with/end with "y"`, and the `should not` forms |
| Details | `should have the "y" attribute`, `the "y" attribute of ...`, `should have the "y" class` |
| Clicking and pointing | `I click`, `I click "text"`, `I hover over`, `I focus`, `I blur`, `I scroll to`, both ends of a drag |
| Forms | `I enter`, `I type ... in`, `I press ... in`, `I clear`, `I check`, `I uncheck`, `I upload` |
| Clipboard | `I select all in`, `I copy the text in`, `I paste the clipboard into` |
| Media and pictures | `I play`, `I mute`, `I take a screenshot of` |

## 3. Where to look

| Step | With 2 matches |
|---|---|
| `I look at the "x" region` | Passes, and later steps look inside either |
| `I click the "Save" button in the "x" region` | Passes if exactly one button is found across the regions |

This has to work this way, because the grammar's own replacement for an old step relies on it: `"First item" should be in an "li" element`.

## Saying which one

These never have this problem, because the sentence says which or how many: `the 2nd "x" button`, `the first`, `the last`, and `3 "x" buttons should exist`. Another way is `I look at the "x" region` first.

## Exact matches come first

All of the above is after the "exact wins" rule. `the "Save" button` means "Save" when "Save draft" also exists, so those aren't several matches. Hidden elements also aren't counted by meaning 2, so a hidden "Save" and a visible "Save" are one match for `I click`.

## What doesn't fit

1. **`should be clickable` only looks at the first.** With a disabled button then an enabled one, it fails, and the other way round it passes. It's the only step like this, and it should be meaning 2. **Recommend fixing.**
2. **The errors don't say what happened.** Most say `strict mode violation`, which is Playwright's term, and comparing says `Expected the "Save" button to be "Save", but it was null`, which is misleading. **Recommend** one message for all of them: `2 "Save" buttons match. Say which: the 2nd "Save" button, or look at one part of the page first.`

## Recommendation for the spec

- Put these three meanings in `GRAMMAR.md`, in place of "Assertions vary by step, as they do today".
- Add examples that hold them in place. Today's examples don't decide most of this, so another library could differ and still pass. One `@fails` example per group in meaning 2, and a passing one for each step in meaning 1, is about 20 examples.
- Add a whole-spec check only if the mutation test shows it's needed.
- Articles stay interchangeable. #435220 is still there for later.
