# web-spec grammar

**Status:** implemented by `@quickpickle/playwright` 2.0.

The grammar is the binding part of the spec: sentence patterns, plus the parameter types that fill
their slots. The glossary then defines every word a slot accepts.

Scope of the first version:

- **Everything has a mouse.** Touch devices are a later epic (#434196).
- **Articles don't change meaning.** `a`, `an` and `the` are interchangeable; specificity is a later epic (#435220).
- **Mismatches** between words and behaviour are parked in `planning/web-spec-mismatches.md`.
- **Chromium is the target.** Differences in other browsers are tracked in `planning/web-spec-browser-support.md`, so people know.

## Principles

1. **One Way To Say Anything.** No synonyms unless there's a really good reason. Opposites aren't
   synonyms: people have to be able to write what they mean, so `enabled` and `disabled` both stay.
2. **Merge step definitions when it makes things clearer.**
3. **Don't mix different domain aspects in one parameter.** Principles 2 and 3 pull against each
   other, and each has to be balanced case by case.
4. **Same-shaped steps are allowed.** When several definitions match, the highest priority wins. Only
   a tie at the same priority is ambiguous.
5. **The browser tool can do the checking.** The grammar doesn't need to know that a heading can't be
   pressed, because Playwright already rejects it.
6. **Names come before nouns,** unless explicitly noted: `the "Docs" browser tab`, `the "note.txt" file`, `the "href"
   attribute`. The exceptions are things that aren't names: values (`I enter "Ann" in ...`, `the url should be "/x"`)
   and addresses (`I go to "/x"`, `a request to "/x"`).

## How this is checked

`pnpm test` compiles every pattern below, checks that every sentence in `spec/` is one this grammar allows, and checks some sentences that should and
shouldn't match. That proves what matches, not how steps behave. Slots are defined in `parameter-types.json`.

It also checks that every pattern is used by an ordinary example, and that every pattern containing `should` is the last step of a `@fails` example, so
a step that always passed couldn't pass the spec. That goes for both `should` and `should not`, and for each `{elementProperty}` value both ways.

The only overlap between patterns is `metatag`, which priority settles. The behaviour described here was tried in Chromium through Playwright, except where
noted, in throwaway scripts during drafting. Only the examples in `spec/` are repeatable tests.

## Timing

Pages take a moment to change, so a step doesn't look just once. It keeps trying until what it's looking for happens, for as long as a library is configured to wait. How long that is, is up to the library. Some of the examples have delays of up to 600ms, so one that gives up sooner won't pass them.

## Parameter types

### Articles: `a/an/the`

Plain text in the pattern, not a parameter. All three mean the same thing, and the grammar doesn't check
you've picked the right one for the next word.

### How names match

The same as today's library:

- A name matches partially and ignores case, so `the "save" button` finds "Save draft".
- If several elements match, an exact match wins, so `the "Save" button` is "Save" when "Save draft" also exists.
- If several still match, see [Several elements](#several-elements).

**Decided: names also match visible text.** Some roles can't be named by their content, so without this `the "Saved" alert` and
`the "One" listitem` would find nothing, even though that's how people would say it and what they'd mean. It applies to every
role: the library looks for the accessible name or the text. This worked in Chromium for labelled and unlabelled elements, with
elements that appear late, and without changing what `the "Save" button` finds.

### `{namedElement}`: `{string} {word}`

How people describe most of a page: the save button, the sidebar region, the "About us" heading.

**Decided: the word has to be one the spec knows.**

| Word | What it finds | Result |
|---|---|---|
| An ARIA role, such as `button` | Elements with that role | Normal |
| `image` | The role `img`, because "img" is so unlike what people say. Both work. `listitem` and `textbox` stay as ARIA has them | Normal |
| `input` | Any form control, by its label or placeholder | Normal: see below |
| `iframe`, `video`, `audio` | These have no ARIA role, so they're found by title, or by label or title | Normal |
| `element` | Whatever the CSS selector in the string matches | Normal, but a library should warn |
| Anything else, such as `accordion`, `sidebar` or `butn` | Nothing, because the step can't run | **An error** |

- **`input`** is a shorthand, so nobody has to know what ARIA calls a spin widget. It covers `<input>` of every type, `<textarea>`, `<select>`, anything `contenteditable`, and the roles
  `textbox`, `searchbox`, `spinbutton`, `slider`, `combobox`, `listbox`, `checkbox`, `radio` and `switch`. A plain label lookup isn't enough, because it also found a
  `<nav>`, button, image and link with that label. Limiting it to these found all 12 kinds of control tried in Chromium, and none of those others.
- **`element`** is for cases that absolutely require a CSS selector, because sites aren't always built to the standards testers would wish. A library should print a warning saying that
  the step depends on the page's markup instead of what a user perceives. This is a suggestion, not a requirement, so the spec doesn't test it.
- **Unknown words fail in every direction.** That includes steps that would otherwise pass when nothing is found, such as `should not exist` and `should be hidden`, so a typo can't
  pass silently. It's an error when the step runs, not an undefined step, so the message can name the word: `Invalid ARIA role: butn`. Today's library already does this.

The spec doesn't implement words like `accordion`, `breadcrumb`, `carousel`, `disclosure` or `sidebar`. A site that needs them has two ways to get them:

- **Override the steps it needs.** A higher-priority step with the same shape takes over, so the error never happens. This isn't the spec's concern.
- **Use a library's configuration.** A library could offer a way to say what an "accordion" or "sidebar" is. This is a later epic (#443663).

Anything else with the same shape can be a separate, higher-priority step. That's how `the "description"
metatag` works here, and how `the "About Us" page` could work later.

### `{elementProperty}`

Back to one list, now that applicability is the browser tool's job. These are grouped here only for reading.

| Words | Plain meaning | Applies to |
|---|---|---|
| `visible` / `hidden` | Displayed / not displayed; see [Hidden](#hidden-and-visible) | Anything |
| `clickable` | Visible, enabled and not covered by anything else | Anything |
| `enabled` / `disabled` | Can / can't be used | Form controls, or anything with `aria-disabled` |
| `editable` / `readonly` | Can / can't be changed, though it can be seen and focused | Text-like fields |
| `required` / `optional` | Must / needn't be filled in before submitting | Form fields |
| `valid` / `invalid` | Its current value passes / fails validation | Form fields |
| `empty` | Has no value or no content | Fields and containers |
| `checked` / `unchecked` | Ticked or switched on / off | Checkbox, radio, switch, tree item |
| `indeterminate` | Neither on nor off, like "select all" when only some are selected | Checkbox, tree item |
| `selected` / `unselected` | Is / isn't the current choice in a set | Option, tab, grid row, tree item |
| `current` | The current item in a set, like the nav link for the page you're on | Anything with `aria-current` |
| `pressed` / `unpressed` | A toggle button that's on / off, like a Bold button | Toggle buttons |
| `expanded` / `collapsed` | Showing / not showing the content it controls | Disclosures, menus, tree items |
| `modal` | A dialog that blocks the rest of the page | `role="dialog"` with `aria-modal`, or a `<dialog>` opened with `showModal()` |
| `open` / `closed` | Showing its contents, or showing at all | `<details>`, `<dialog>`, popovers |
| `playing` / `paused` | Is / isn't currently playing | Video, audio |
| `muted` / `unmuted` | Sound is off / on | Video, audio |
| `ended` | Has played to the end | Video, audio |
| `focused` / `unfocused` | Is / isn't where the keyboard input goes | Focusable elements |
| `busy` | Still updating (`aria-busy`) | Anything |
| `in the viewport` / `out of the viewport` | On / off the visible part of the page | Anything |

This now covers all of ARIA's state attributes as far as I can tell: `aria-hidden` through `visible` and `hidden`, and the
rest under their own names. Tree items worked in Chromium for `expanded`, `collapsed`, `selected` and `indeterminate`.

Several of these need more than a built-in Playwright check:

- **`clickable`:** a trial click, which does everything except the click itself. It passed on a free button, and failed on a covered
  button and a disabled one.
- **`open`:** the `open` property for `<details>` and `<dialog>`, and `:popover-open` for popovers. All three worked. Menus and
  disclosures built with ARIA use `expanded`.
- **`playing`, `paused`, `muted`, `ended`:** the media element's own properties.

- **`modal`:** a native `<dialog>` opened with `showModal()` has no `aria-modal` attribute. It has to be checked with `:modal`
  too, which correctly tells it apart from a non-modal `<dialog open>`.
- **`current`:** `aria-current="false"` doesn't count, and other values such as `step` and `page` do.
- **`expanded`:** a native `<details>` has no such state in Playwright, so the library has to read its `open` property.

**Is `busy` testable?** Yes, by reading the attribute: `toHaveAttribute('aria-busy', 'true')` works in
Playwright. Playwright has no built-in check for it, while Testing Library's `getByRole` has a `busy` option.
Since it's a real ARIA state with a usable check, I've put it back.

### Other slot values

| Type | Values | Notes |
|---|---|---|
| `{should}` | `should`, `should not`, `should NOT`, `SHOULD`, `SHOULD NOT` | QuickPickle's built-in parameter, used as it is |
| `{ordinal}` | `first`, `last`, `2nd`, `3rd`, `4th`, and so on | See [Count and position](#count-and-position) |
| `{browserDialog}` | `dialog`, `alert`, `confirm`, `prompt`, `beforeunload` | `dialog` means any of the others. See [Dialogs](#dialogs) |
| `{click}` | Any modifiers, then optionally `double-` or `triple-`, then optionally `right-` or `middle-`, then `click` or `clicks` | See below |
| `{drag}` | `drag`, `drop`, `drags`, `drops` | See [Dragging](#dragging) |
| `{actor}` | `I`, `the user`, and whoever a project names | See [Actors](#actors) |
| `{compareText}` | `be`, `contain`, `start with`, `end with` | `be` is exact |
| `{pageProperty}` | `url`, `title` | Properties of the page |
| `{browserProperty}` | `browser`, `user agent` | Properties of the browser |
| `{direction}` | `up`, `down`, `left`, `right` | |
| `{position}` | `center`, `top edge`, `bottom edge`, `left edge`, `right edge`, `top left corner`, `top right corner`, `bottom left corner`, `bottom right corner` | Drag targets |
| `{requestMethod}` | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` | |
| `{keys}` | `Tab`, `Tab Tab Enter`, `ControlOrMeta+A` | Key names start with a capital |
| `{networkStatus}` | `online`, `offline`, `slow` | See [Network conditions](#network-conditions) |

### `{click}`

The modifiers are `Control`, `Meta`, `ControlOrMeta`, `Shift` and `Alt`, in any combination. `ControlOrMeta` is Cmd on a Mac
and Ctrl elsewhere. These are Playwright's spellings, and `Control`, `Meta`, `Shift` and `Alt` are also the browser's own key
names, so `{click}` and `{keys}` agree and nothing needs translating.

```ts
regexp: /(?:(?:ControlOrMeta|Control|Meta|Shift|Alt)-)*(?:double-|triple-)?(?:right-|middle-)?clicks?/
```

Examples are `click`, `Shift-click`, `double-click`, `right-click`, `Alt-triple-middle-click` and
`ControlOrMeta-Shift-double-right-click`. There's no `left-`, since that's what `click` means. The longest of these
fired the right events in Chromium, with the correct button, click count and modifiers.

## Test pages

Every library has to supply this one step, which is how the spec's examples load a page. See `README.md`.

```gherkin
the page contains:
```

## Words with two meanings

Browser vocabulary, ARIA and everyday English overlap. Each of these is a real ARIA role, and a browser or English word too:

| Word | As a page element | As something else | How the grammar tells them apart |
|---|---|---|---|
| `alert` | `role="alert"`, often a toast message | The browser's `alert()` window | `the "Saved" alert` / `the browser alert` |
| `dialog` | `<dialog>` or `role="dialog"` | Any browser dialog window | `the "Confirm" dialog` / `the browser dialog` |
| `tab` | `role="tab"` in a tab list | A browser tab | `the "Settings" tab` / `the 2nd browser tab` |
| `button` | A button element | A mouse button | `the "Save" button` / `right-click` |
| `select` | `<select>`, which is the role `combobox` or `listbox` | Picking something, or `I select all` | `the "Color" combobox` / `I select "Blue"` |
| `selected` | `aria-selected` | Selected text | `should be selected` / `I copy the selection` |
| `title` | A `title` attribute | The page's title | `the "title" attribute of ...` / `the title should be` |
| `navigation` | `role="navigation"` | Going to another page | `the "Main" navigation` / `I go to` |
| `status` | `role="status"` | The network's status, an HTTP status | `the "Ready" status` / `the network is` / `should have returned` |
| `menu` | `role="menu"` | The browser's right-click menu | The browser's menu isn't covered |
| `scrollbar` | `role="scrollbar"` | The browser's scrollbars | The browser's scrollbars aren't covered |
| `window` | An abstract ARIA role, not for use on a page | A browser window | Pop-ups count as browser tabs |

**The rule:** page elements always have a quoted name, and anything belonging to the browser says `browser`. So `alert` can mean both, and
which one is always clear from the sentence.

## Sentence patterns

Most patterns are about **the page**. **The browser** is a separate domain with its own steps, covering dialogs, tabs and downloads,
network conditions and browser size.

### Elements and text on the page

```gherkin
{string} {should} be on the page
{actor} {should} see {string}
a/an/the {namedElement} {should} be on the page
{actor} {should} see a/an/the {namedElement}
{string} {should} be in/on a/an/the {namedElement}
a/an/the {namedElement} {should} be in/on a/an/the {namedElement}
a/an/the {namedElement} {should} exist
a/an/the hidden {namedElement} {should} exist
a/an/the {namedElement} {should} be {elementProperty}
a/an/the {namedElement} {should} {compareText} {string}
```

`"Welcome" should be on the page` claims only that the text is on the page, not that a person can see it.

The two named forms work the same way, so `a "Saved" alert should be on the page` and `I should see a "Saved" alert` are the same
check.

`I {should} see ...` is an **exact duplicate** of `... {should} be on the page`, kept because the sentence is so familiar. The name of
the step overpromises, and the documentation has to say so: **it doesn't test for visibility in the way a person
would understand it.** An element can pass while faded out, off-screen or covered by another element.

`{string} {should} be in/on ...` also merges several old forms: `"First item" should be in an "li" element` replaces
`I should see an "li" with the text "First item"`.

`{compareText}` uses a form control's value, and the text of anything else. A select with several chosen has all of them, separated by commas: `"Red,Blue"`.

### Count and position

```gherkin
{int} {namedElement} {should} exist
the {ordinal} {namedElement} {should} exist
the {ordinal} {namedElement} {should} be {elementProperty}
the {ordinal} {namedElement} {should} {compareText} {string}
{actor} {click} the {ordinal} {namedElement}
{actor} enter/enters/select/selects/choose/chooses {string} in/for/from the {ordinal} {namedElement}
{actor} look(s) at the {ordinal} {namedElement}
```

- **Counting:** `3 "Save" buttons should exist`. The role word is plural, so the library has to strip the `s`, or the `es` in
  `checkboxes`.
- **What gets counted:** names match as they do everywhere else, so with "Save", "Save" and "Save draft", exact wins and `2 "Save"
  buttons should exist` passes.
- **Position:** `the 2nd "Save" button`. It counts through the same matches, so `last` here is the last exact match. Asking for
  a position that doesn't exist fails.
- **Which steps get a position:** only these, because every combination would double the number of patterns. For anything
  else, `I look at the 2nd "Item" row` scopes the steps that follow.

### Attributes and classes

```gherkin
a/an/the {namedElement} {should} have the {string} attribute
the {string} attribute of a/an/the {namedElement} {should} {compareText} {string}
a/an/the {namedElement} {should} have the {string} class
```

All of these worked in Chromium. An attribute with an empty value still counts as present, and `the "bi" class` doesn't match
an element with the class `big`.

### Video and audio

```gherkin
{actor} play/plays/pause/pauses a/an/the {namedElement}
{actor} mute/mutes/unmute/unmutes a/an/the {namedElement}
```

These work directly on the media element, because the controls a browser draws for it aren't elements a step could click. Custom
player controls are usually ordinary buttons, so `I click the "Play" button` covers those.

In all three browsers, playing, pausing and muting worked, and `ended` was true at the end, though in Firefox my 0.4-second clip finished
before I could check it mid-play. Playing didn't need an earlier click, in Playwright at least. Audio was tested with a WAV file, and video only with a canvas stream, not a real video file.

**Playwright's Chromium reports no support for H.264 video (most MP4s).** A real site's video may not load in it, and Chrome itself
may be needed. See `planning/web-spec-browser-support.md`.

### Page and browser

```gherkin
the {pageProperty} {should} {compareText} {string}
the {browserProperty} {should} {compareText} {string}
the {string} metatag {should} {compareText} {string}
all accessibility tests should pass
```

A url starting with `/` means the same as in `I go to "/x"`: with `be` and `start with`, it's compared from the path. Otherwise it's the whole address.

The `metatag` pattern outranks `a/an/the {namedElement} {should} {compareText} {string}`, which also
matches it.

### Clicking, hovering, focusing

```gherkin
{actor} {click} {string}
{actor} {click} {string} in/on a/an/the {namedElement}
{actor} {click} a/an/the {namedElement}
{actor} {click} a/an/the {namedElement} in/on a/an/the {namedElement}
{actor} hover(s) over a/an/the {namedElement}
{actor} focus(es) a/an/the {namedElement}
{actor} blur(s) a/an/the {namedElement}
{actor} scroll(s) to a/an/the {namedElement}
```

### Dragging

```gherkin
{actor} {drag} a/an/the {namedElement} to/on a/an/the {namedElement}
{actor} {drag} a/an/the {namedElement} to/on the {position} of a/an/the {namedElement}
{actor} {drag} a/an/the {namedElement} {int} pixels {direction}
{actor} drop(s) it
```

**Decided:** to drop something, you have to actually drop it.

- **`drag`** picks the element up and moves it, and keeps holding. Scenarios can then check things like a
  highlighted drop zone. In Chromium, `dragstart` and `dragenter` fired and the highlight was there to check.
- **`drop`** does the same and lets go.
- **`I drop it`** lets go of whatever is being held, which also worked in Chromium. It should fail if
  nothing is held.

Dropping on `top left corner` and `bottom right corner` landed where expected, a couple of pixels inside the corner.

### Forms

```gherkin
{actor} enter/enters/select/selects/choose/chooses {string} in/for/from a/an/the {namedElement}
{actor} enter/enters/select/selects/choose/chooses {string} in/for/from a/an/the {namedElement} in/on a/an/the {namedElement}
{actor} enter(s) the following in/for a/an/the {namedElement}:
{actor} enter(s) the following:
{actor} check(s) a/an/the {namedElement}
{actor} uncheck(s) a/an/the {namedElement}
{actor} clear(s) a/an/the {namedElement}
{actor} upload(s) {string} to a/an/the {namedElement}
```

`enter`, `select` and `choose` are the same step, on any control, because the intended action is clear either way.
If someone wants to `choose` some text for a textbox, that's fine. This is a deliberate exception to One Way To Say
Anything: other libraries use all of these words, so people will reach for them.

| Library | Text field | Dropdown | Radio |
|---|---|---|---|
| Capybara | `fill_in` | `select "Option", from: "Box"` | `choose` |
| Cypress | | `.select()` | |
| Playwright | `fill` | `selectOption` | `check` |

The library picks the action from the control. All of these were measured in Chromium:

| Control | Role | What the step does |
|---|---|---|
| text, email, tel, url, password, search, textarea, number | `textbox`, `searchbox`, `spinbutton` | Fills it |
| date, time, datetime-local, month, week, color, range | `textbox`, `slider` | Fills it |
| An input with a `datalist` | `combobox` | Fills it |
| contenteditable | `textbox` if it has the role; otherwise use `input` | Fills it |
| select | `combobox` | Picks the option |
| select with `size` or `multiple` | `listbox` | Picks the option; several work too |
| Custom listbox | `listbox` | Clicks the option |
| Custom combobox | `combobox` | Clicks it open, then clicks the option |
| Radio group | `radiogroup`, or `group` for a fieldset | Checks the radio with that name |

Custom comboboxes vary a lot. I tested an input and a styled div, and each needed its own fixture. A real
component library will be the true test.

Checkboxes keep `I check`, and files keep `I upload`, since neither is really "entering" anything.

`I enter the following:` takes a table covering a whole form, with a name, a word and a value in each row.

**`I type` has to check the field first.** Playwright's `pressSequentially` reported success on a disabled field, and nothing was typed.

**Decided: `I enter` doesn't leave the field.** A browser only fires `change` on a text field when focus leaves it, and this was the same in Chromium, Firefox and WebKit. So an app that validates on
`change` needs `I blur the "Name" textbox`, or a click somewhere else, before its error appears. The field keeps focus so that `I press Enter` can come next. Dropdowns fire `change` straight away.

### Keyboard

`I type` sends real keystrokes, while `I enter` just sets the value. The no-target forms type wherever the
focus is, and the `following` forms take long text as a doc string. Multi-line typing worked in Chromium.

```gherkin
{actor} type(s) {string}
{actor} type(s) {string} in/for a/an/the {namedElement}
{actor} type(s) the following:
{actor} type(s) the following in/for a/an/the {namedElement}:
{actor} press(es) {keys}
{actor} press(es) {keys} in a/an/the {namedElement}
```

### Clipboard

```gherkin
{actor} copy/copies {string} to the clipboard
the clipboard {should} {compareText} {string}
{actor} select(s) all
{actor} select(s) all in a/an/the {namedElement}
{actor} copy/copies the selection
{actor} cut(s) the selection
{actor} copy/copies the text in/from a/an/the {namedElement}
{actor} paste(s) from the clipboard
{actor} paste(s) the clipboard into a/an/the {namedElement}
```

Copying from a heading and a field, and pasting into a field, all worked on a `page.route` fake address. The
clipboard doesn't exist on `about:blank`, so the spec's test pages need `https://spec.test` or similar.

There is one clipboard, shared by every actor: what one actor copies, any actor can paste.

### Navigation

```gherkin
{actor} go(es) to the home page
{actor} go(es) to {string}
{actor} load(s) the {string} file
{actor} go(es) back
{actor} go(es) forward
{actor} reload(s) the page
```

### Regions

```gherkin
{actor} look(s) at a/an/the {namedElement}
{actor} look(s) at the full page
```

Only the most common steps have an inline `in/on`: clicking, entering, and being on the page. Everything else
uses `I look at`.

### Waiting

```gherkin
{actor} wait(s) for a/an/the {namedElement} to be {elementProperty}
{actor} wait(s) for a/an/the {namedElement} to exist
{actor} wait(s) for a/an/the {namedElement} to not exist
{actor} wait(s) for {string} to be visible/hidden
{actor} wait(s) for a request to {string}
{actor} wait(s) for a {requestMethod} request to {string}
{actor} wait(s) {int}ms
```

Waiting takes the whole of `{elementProperty}`, so `I wait for the "Save" button to be enabled` works. Only
the visibility and existence ones were measured.

**Decided:** `I wait for a request` waits for it to finish, because that's what the wording implies. `a request to "/x" should have been made` only needs it
to have been sent. If a step ever needs to wait for a request to be sent, it's the one that needs extra words.

### Network requests

```gherkin
a request to {string} {should} have been made
a {requestMethod} request to {string} {should} have been made
a request to {string} {should} have returned {int}
a {requestMethod} request to {string} {should} have returned {int}
```

### Dialogs

```gherkin
the browser {browserDialog} {should} be open
the browser {browserDialog} {should} {compareText} {string}
{actor} accept(s) the browser {browserDialog}
{actor} dismiss(es) the browser {browserDialog}
{actor} enter(s) {string} in the browser prompt
```

These are the browser's own `alert`, `confirm` and `prompt` windows, and `beforeunload`, the "you have unsaved changes" warning. Dialogs built into the page are ordinary elements, like
`the "Confirm" dialog`.

Scenarios read in the order things happen, with no setup step before the click:

```
When I click the "Delete" button
Then the browser confirm should contain "Are you sure?"
When I accept the browser confirm
Then "Deleted" should be on the page
```

This worked in Chromium, Firefox and WebKit, for accepting, dismissing and entering text. The library has to do three things:

- **Hold the dialog open.** It listens for dialogs without answering them, and an action step finishes as soon as a dialog opens,
  rather than waiting for its click to finish.
- **Allow for one that's still opening.** A dialog can open a moment after the key press that caused it, so `should be open` and `I accept` need to retry briefly.
- **Fail fast while one is open.** Page checks hang while a dialog is open: one was still blocked after 3 seconds in all three
  browsers. Any other step should fail immediately, saying `A browser confirm is open ("Are you sure?"). Accept or dismiss it first.`
- **Deal with one left open** when a scenario ends. I'd fail the scenario, so a dialog nobody expected doesn't go unnoticed.

A `beforeunload` dialog works the same way. Clicking a link opened one in all three browsers, dismissing it stayed on the page, and accepting it left. Its
text can't be relied on, though: it was empty in Chromium, and Firefox shows its own wording, so don't use `should contain` with it. Browsers may also only show
it after someone has interacted with the page, although in these tests it appeared without that.

### Browser tabs

```gherkin
{actor} open(s) a new browser tab
{actor} switch(es) to the {ordinal} browser tab
{actor} switch(es) to the {string} browser tab
{actor} close(s) the browser tab
{int} browser tab(s) {should} be open
```

These are how to select a tab after it's created:

- **`the 2nd browser tab`** counts in the order the tabs were opened, and closing one moves the later ones up. `first` works too, and
  `last` is the most recently opened.
- **`the "Docs" browser tab`** finds a tab by its title, matching partially like other names.

New tabs and pop-ups appear with no listener set up beforehand, so `When I click the "Docs" link` followed by
`And I switch to the last browser tab` just works. A library has to allow for a tab that's still opening, though: a click returned at 69ms and the new tab appeared at 94ms, so switching
straight away finds the old tab. `@quickpickle/playwright` waits until the number of tabs has been steady for 150ms. All of this worked in Chromium, and new tabs also appeared in Firefox and WebKit. Steps can
act on any tab without bringing it to the front. After `I close the browser tab`, the library should switch to the previous tab.

### Iframes

There are no new patterns. `iframe` joins `input` and `element` as a word that isn't an ARIA role, and finds a frame by its title:

```
Given I look at the "Embed" iframe
When I click the "Inner" button
```

Using a frame as a region worked in all three browsers for finding, reading and clicking.

### Downloads

```gherkin
the {string} file {should} have been downloaded
the downloaded {string} file {should} {compareText} {string}
```

The library records downloads as they happen, as it does for network requests. Both the filename and contents could be read in
Chromium and Firefox, but not WebKit. See `planning/web-spec-browser-support.md`.

### Network conditions

```gherkin
the network is {networkStatus}
the network becomes {networkStatus}
```

Measured in Chromium, Firefox and WebKit:

| Status | What it does | Result |
|---|---|---|
| `offline` | Playwright's `setOffline(true)` | `navigator.onLine` is false in all three. In Firefox, a real request that had worked was then blocked |
| `online` | Undoes the other two | `navigator.onLine` is true and requests work again in all three |
| `slow` | Delays every request with a route | A 600ms delay applied in all three |

- **`offline` needs extra work in Chromium.** Requests served by a route still succeed there while offline, but
  are blocked in Firefox and WebKit. Since the spec's test pages use routes, the library should block routed requests
  itself so `offline` means one thing. I haven't tested that fix yet.
- **`slow` adds at least half a second to every request.** A library can make it slower, or configurable. Chromium also has a real network throttle through its developer tools
  protocol, but the route approach works in all three browsers.

### Scrolling and browser size

```gherkin
{actor} scroll(s) {direction}
{actor} scroll(s) {direction} {int} pixels
the browser size is {word}
the browser size is {int} x {int}
{actor} resize(s) the browser to {word}
{actor} resize(s) the browser to {int} x {int}
```

Libraries SHOULD provide a configurable way for testers to specify browser sizes by name. This spec defines `mobile`, narrower than 800 pixels, and `desktop`, 800 pixels or wider, as its default implementation, but libraries MAY set these values only for the purpose of passing this spec and provide different or no defaults for their end users.

### Screenshots

```gherkin
{actor} take(s) a screenshot
{actor} take(s) a {string} screenshot
{actor} take(s) a screenshot of a/an/the {namedElement}
{actor} take(s) a {string} screenshot of a/an/the {namedElement}
the {string} screenshot should match
the {string} screenshot of a/an/the {namedElement} should match
```

**Decided:** comparing is a snapshot test. A stored picture stays between runs, and later runs are compared with it. Where it's stored, what happens on a first run with nothing to
compare with, and how it gets updated are up to the library, and aren't tested.

The spec only runs once, with no stored files, so it can't test a later run. It tests the comparison instead: a named screenshot can be taken in the same scenario, which gives the step
something to compare with. That shows a matching picture passes and a changed one fails, not that pictures last between runs.

**Left for the next version:** comparing with no name. The stored picture belongs to that step of that scenario, so no earlier step can create it, and nothing portable can be
shipped because rendering differs between machines. Testing it would need a second step that every library supplies, to store a picture for the step that follows. A library can still offer these:

```
the screenshot should match
the screenshot of a/an/the {namedElement} should match
```

## Actors

A scenario can have several actors at once: two people in the same document, an admin and a visitor, a phone and a laptop. In a web UI, each has a separate **browser context**, with its own cookies, storage, tabs, dialogs and downloads.

These words come from Gherkin: a **Context** is a `Given` step, an **Action** is a `When` step, and an **Outcome** is a `Then` step.

**Decided:**

*Naming actors*

1. An actor is named with `{actor}`. `I` and `the user` are always there, and a project can add people, roles or devices.
2. A library has to offer a way to add names. `I` and `the user` need no setup.
3. An actor's name never includes an article: `an admin` and `the admin` are one actor, `admin`. A name that a project declares with an article takes any of `a`, `an` or `the`, and one declared without takes none, so there's no `the Alice`. A name is never quoted.
4. Every identity has its own browser. `a browser for {actor}` and `the following browsers:` set up actors, creating their identity and opening it, without changing which actor is current. `I am {actor}` does the same, if it needs to. A name that a project has declared but that has not been set up in the scenario has no identity and no browser, and using it is an error, so that `Bob should not see "Secret"` can't pass in a browser that never existed.

*Sentences*

5. Every Action names its actor, and can be first or third person: `I click`, `Alice clicks`. As with `a/an/the`, the grammar doesn't check that the verb agrees. An Action that doesn't name one has to be documented here, and applies to the current actor. The only one so far is `the network becomes {networkStatus}`.
6. Outcomes are passive, and apply to the current actor. The exceptions are `{actor} {should} see {string}` and `{actor} {should} see a/an/the {namedElement}`, because those are what people need to check across actors.
7. Any other Outcome across actors is for a project to add.

A library SHOULD run a project's step as the actor its pattern starts with, so that step authors don't have to switch actors themselves, and projects with only `I` don't have to handle an actor at all.

*The current actor*

8. `I` and `the user` mean the current actor.
9. Only `I am (using ){actor}` changes it. An Action by another actor happens in their browser and leaves the current actor alone, and so does an Outcome.

This needs care when writing a scenario, because the next passive sentence is still about the current actor:

```
Given I am Alice
When Bob goes to "/admin"
Then the "Delete" button should not exist    # This is about Alice's browser, not Bob's
```

That's right when it's what's meant, as in `When Bob clicks "Send"`, `Then I should see "New message"`. To check Bob's browser, write `Given I am Bob` first.

*How things are, and what changes*

10. A sentence saying how things **are** applies to every actor's browser, and to any opened later: `the network is offline`, `the browser size is mobile`.
11. An Action changes one actor's browser: `I resize the browser to mobile`, `the network becomes offline`. The clipboard is the exception: there is one clipboard, shared by every actor as if they sat at one computer, so after `Bob copies "x" to the clipboard` I paste "x", and `the clipboard should be "x"` names no actor.
12. Future steps follow the same pattern.
13. Tags are up to each library, and aren't part of the spec.

The spec's examples use `I`, `Alice`, `Bob`, `the laptop` and `an admin`. See `README.md`.

```gherkin
a browser for {actor}
the following browsers:
I am (using ){actor}
```

## Several elements

**Decided.** After exact matches have won, what happens when several elements still match depends on what the sentence is for. There are three meanings, and `a`, `an` and `the` make no difference.

| Meaning | Sentences | Passes when | `should not` passes when |
|---|---|---|---|
| **Is there one?** | `should exist`, `should be visible`, `should be hidden`, `should be on the page`, `I should see`, `should be in/on`, and waiting for these | At least one matches | None match |
| **That one** | Every other property, comparing, attributes, classes and every action | Exactly one matches, and it's so | Exactly one matches, and it's not so |
| **Where to look** | `I look at`, and `in/on` at the end of a sentence | Looks inside all of them | |

- **Several matches fail `That one` both ways,** with `should` and `should not`, because the sentence doesn't say which it means.
- **`should be hidden` is the exact opposite of `should be visible`,** so it passes only if none are visible.
- **Hidden elements don't count for actions,** so a hidden "Save" and a visible "Save" are one match for `I click`.
- **Saying which or how many is always fine:** `the 2nd "Save" button`, `the last "Save" button`, `3 "Save" buttons should exist`.

A library should say what went wrong when several match, and how to say which.

## What the words don't promise

Some of these will surprise people, but they're decisions and not mistakes.

| Sentence | What it does | Why |
|---|---|---|
| `"x" should be on the page`, `I should see "x"` | Passes for text that's faded out, off-screen, covered, the same color as its background, or far down the page | It's on the page. Whether a person could see it is a harder question |
| The same | Fails for text that's `visibility: hidden`, zero height, or in a closed `<details>` | It isn't displayed |
| The same | Fails for a field's value or placeholder, an image's `alt`, and text in an iframe | Use `the "x" input should be "y"`, or `I look at the "x" iframe` |
| `the "x" heading should be enabled` | Passes | Anything that isn't disabled is enabled |
| `the "x" button should be out of the viewport` | Passes if there's no such button | It's the opposite of `in the viewport`, in the same way that `hidden` is of `visible` |
| `in the viewport` | Passes with only part of it showing | "In" means at least partly in |
| A button inside `aria-hidden="true"` | `visible` and `exist` pass, and `I click` can't find it | Actions don't count hidden elements. Use the `element` word |
| `I should see "save"`, on a page saying "Unsaved changes" | Passes | Finding matches part of the text, and ignores case |
| `the "Save" button should not exist`, with only "Save draft" | Fails | The same: it would find that one |
| `should contain "ann"`, for "Ann" | Fails | Comparing respects case, though finding doesn't |
| `I type` into a date field | Produces a wrong date | `I type` is raw keystrokes. Use `I enter` |
| `I scroll down`, with the pointer over a scrolling box | Scrolls the box | It's what a mouse wheel does |
| Password, date and color fields as `textbox`, file as `button` | Found that way | The browser tool's roles. The `input` word finds all of them |

## Hidden and visible

**Decided.**

| Sentence | Displayed | Not displayed | Absent |
|---|---|---|---|
| `the X should be visible` | Pass | Fail | Fail |
| `the X should be hidden` / `should not be visible` | Fail | Pass | Pass |
| `the X should exist` | Pass | Pass | Fail |
| `the X should not exist` | Fail | Fail | Pass |
| `a hidden X should exist` | Fail | Pass | Fail |

That last row is the way to say there's a hidden element on the page. `should not be visible` doesn't differ from
`should be hidden`, which is effectively what Cypress does. If it required the element to exist, it would no longer be
the plain negation of `should be visible`, and `{should}` wouldn't mean the same thing everywhere.

**Background:** tools don't agree, so there was no convention to follow.

| Tool | Present but not displayed | Absent |
|---|---|---|
| Playwright (`toBeHidden`, `not.toBeVisible`) | Passes | Passes |
| Cypress (`not.be.visible`) | Passes | Fails: use `not.exist` |
| jest-dom (`toBeVisible`) | `not.toBeVisible` passes | Advice is to use `not.toBeInTheDocument` |
| Capybara | Ignored by default; `visible: :hidden` asks for them | Not established |

**For the library:** role lookups skip hidden elements by default, so these steps need Playwright's
`includeHidden: true`. With it, a `display:none` button went from 0 matches to 1, and a button that's displayed but
inside `aria-hidden="true"` correctly stopped counting as hidden.

## Not covered yet

- **Later issues:** colors (#437046), other element details (#437150), cookies and storage (#437260), other page settings (#437313), more states and media controls (#439932), elements with no name (#440941).
- **Later epics:** identities, touch devices (#434196), article specificity (#435220).
- **Color scheme:** already handled by the `@light` and `@dark` tags, so the grammar doesn't need it.
- **Network:** mocking responses.
- **Screenshots:** comparing with no name. See [Screenshots](#screenshots).
- **Component testing:** `I render the "Example" component`, from `packages/browser`.
