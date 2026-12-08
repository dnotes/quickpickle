# Feature: Should

`should` and `should not` are exact opposites, whatever follows them, so a step that always passed for one of them wouldn't be doing half its job. The examples here each show one sentence working and its opposite failing.

- **Words:** `visible`, `hidden`, `clickable`, `enabled`, `disabled`, `editable`, `readonly`, `required`, `optional`, `valid`, `invalid`, `empty`, `checked`, `unchecked`, `indeterminate`, `selected`, `unselected`, `current`, `pressed`, `unpressed`, `expanded`, `collapsed`, `modal`, `busy`, `open`, `closed`, `playing`, `paused`, `muted`, `unmuted`, `ended`, `focused`, `unfocused`, `in the viewport`, `out of the viewport`
- **Sources:** none: this is defined by the spec

## Rule: Every property fails when it isn't so

### Example: visible, when it is

* Given the page contains:

  ```html
  <button>Go</button>
  ```

* Then the "Go" button should be visible

`@fails`
### Example: visible, when it is, fails the opposite

* Given the page contains:

  ```html
  <button>Go</button>
  ```

* Then the "Go" button should not be visible

`@fails`
### Example: visible, when it is not, fails

* Given the page contains:

  ```html
  <button style="display: none">Go</button>
  ```

* Then the "Go" button should be visible

### Example: hidden, when it is

* Given the page contains:

  ```html
  <button style="display: none">Go</button>
  ```

* Then the "Go" button should be hidden

`@fails`
### Example: hidden, when it is, fails the opposite

* Given the page contains:

  ```html
  <button style="display: none">Go</button>
  ```

* Then the "Go" button should not be hidden

`@fails`
### Example: hidden, when it is not, fails

* Given the page contains:

  ```html
  <button>Go</button>
  ```

* Then the "Go" button should be hidden

### Example: clickable, when it is

* Given the page contains:

  ```html
  <button>Go</button>
  ```

* Then the "Go" button should be clickable

`@fails`
### Example: clickable, when it is, fails the opposite

* Given the page contains:

  ```html
  <button>Go</button>
  ```

* Then the "Go" button should not be clickable

`@fails`
### Example: clickable, when it is not, fails

* Given the page contains:

  ```html
  <button disabled>Go</button>
  ```

* Then the "Go" button should be clickable

### Example: enabled, when it is

* Given the page contains:

  ```html
  <button>Go</button>
  ```

* Then the "Go" button should be enabled

`@fails`
### Example: enabled, when it is, fails the opposite

* Given the page contains:

  ```html
  <button>Go</button>
  ```

* Then the "Go" button should not be enabled

`@fails`
### Example: enabled, when it is not, fails

* Given the page contains:

  ```html
  <button disabled>Go</button>
  ```

* Then the "Go" button should be enabled

### Example: disabled, when it is

* Given the page contains:

  ```html
  <button disabled>Go</button>
  ```

* Then the "Go" button should be disabled

`@fails`
### Example: disabled, when it is, fails the opposite

* Given the page contains:

  ```html
  <button disabled>Go</button>
  ```

* Then the "Go" button should not be disabled

`@fails`
### Example: disabled, when it is not, fails

* Given the page contains:

  ```html
  <button>Go</button>
  ```

* Then the "Go" button should be disabled

### Example: editable, when it is

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* Then the "Name" textbox should be editable

`@fails`
### Example: editable, when it is, fails the opposite

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* Then the "Name" textbox should not be editable

`@fails`
### Example: editable, when it is not, fails

* Given the page contains:

  ```html
  <label>Name <input readonly></label>
  ```

* Then the "Name" textbox should be editable

### Example: readonly, when it is

* Given the page contains:

  ```html
  <label>Name <input readonly></label>
  ```

* Then the "Name" textbox should be readonly

`@fails`
### Example: readonly, when it is, fails the opposite

* Given the page contains:

  ```html
  <label>Name <input readonly></label>
  ```

* Then the "Name" textbox should not be readonly

`@fails`
### Example: readonly, when it is not, fails

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* Then the "Name" textbox should be readonly

### Example: required, when it is

* Given the page contains:

  ```html
  <label>Name <input required></label>
  ```

* Then the "Name" textbox should be required

`@fails`
### Example: required, when it is, fails the opposite

* Given the page contains:

  ```html
  <label>Name <input required></label>
  ```

* Then the "Name" textbox should not be required

`@fails`
### Example: required, when it is not, fails

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* Then the "Name" textbox should be required

### Example: optional, when it is

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* Then the "Name" textbox should be optional

`@fails`
### Example: optional, when it is, fails the opposite

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* Then the "Name" textbox should not be optional

`@fails`
### Example: optional, when it is not, fails

* Given the page contains:

  ```html
  <label>Name <input required></label>
  ```

* Then the "Name" textbox should be optional

### Example: valid, when it is

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* Then the "Name" textbox should be valid

`@fails`
### Example: valid, when it is, fails the opposite

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* Then the "Name" textbox should not be valid

`@fails`
### Example: valid, when it is not, fails

* Given the page contains:

  ```html
  <label>Name <input required></label>
  ```

* Then the "Name" textbox should be valid

### Example: invalid, when it is

* Given the page contains:

  ```html
  <label>Name <input required></label>
  ```

* Then the "Name" textbox should be invalid

`@fails`
### Example: invalid, when it is, fails the opposite

* Given the page contains:

  ```html
  <label>Name <input required></label>
  ```

* Then the "Name" textbox should not be invalid

`@fails`
### Example: invalid, when it is not, fails

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* Then the "Name" textbox should be invalid

### Example: empty, when it is

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* Then the "Name" textbox should be empty

`@fails`
### Example: empty, when it is, fails the opposite

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* Then the "Name" textbox should not be empty

`@fails`
### Example: empty, when it is not, fails

* Given the page contains:

  ```html
  <label>Name <input value="Ann"></label>
  ```

* Then the "Name" textbox should be empty

### Example: checked, when it is

* Given the page contains:

  ```html
  <label>Agree <input type="checkbox" checked></label>
  ```

* Then the "Agree" checkbox should be checked

`@fails`
### Example: checked, when it is, fails the opposite

* Given the page contains:

  ```html
  <label>Agree <input type="checkbox" checked></label>
  ```

* Then the "Agree" checkbox should not be checked

`@fails`
### Example: checked, when it is not, fails

* Given the page contains:

  ```html
  <label>Agree <input type="checkbox"></label>
  ```

* Then the "Agree" checkbox should be checked

### Example: unchecked, when it is

* Given the page contains:

  ```html
  <label>Agree <input type="checkbox"></label>
  ```

* Then the "Agree" checkbox should be unchecked

`@fails`
### Example: unchecked, when it is, fails the opposite

* Given the page contains:

  ```html
  <label>Agree <input type="checkbox"></label>
  ```

* Then the "Agree" checkbox should not be unchecked

`@fails`
### Example: unchecked, when it is not, fails

* Given the page contains:

  ```html
  <label>Agree <input type="checkbox" checked></label>
  ```

* Then the "Agree" checkbox should be unchecked

### Example: indeterminate, when it is

* Given the page contains:

  ```html
  <div role="checkbox" aria-checked="mixed" aria-label="All" tabindex="0"></div>
  ```

* Then the "All" checkbox should be indeterminate

`@fails`
### Example: indeterminate, when it is, fails the opposite

* Given the page contains:

  ```html
  <div role="checkbox" aria-checked="mixed" aria-label="All" tabindex="0"></div>
  ```

* Then the "All" checkbox should not be indeterminate

`@fails`
### Example: indeterminate, when it is not, fails

* Given the page contains:

  ```html
  <div role="checkbox" aria-checked="true" aria-label="All" tabindex="0"></div>
  ```

* Then the "All" checkbox should be indeterminate

### Example: selected, when it is

* Given the page contains:

  ```html
  <div role="listbox" aria-label="Fruit"><div role="option" aria-selected="true">Apple</div></div>
  ```

* Then the "Apple" option should be selected

`@fails`
### Example: selected, when it is, fails the opposite

* Given the page contains:

  ```html
  <div role="listbox" aria-label="Fruit"><div role="option" aria-selected="true">Apple</div></div>
  ```

* Then the "Apple" option should not be selected

`@fails`
### Example: selected, when it is not, fails

* Given the page contains:

  ```html
  <div role="listbox" aria-label="Fruit"><div role="option" aria-selected="false">Apple</div></div>
  ```

* Then the "Apple" option should be selected

### Example: unselected, when it is

* Given the page contains:

  ```html
  <div role="listbox" aria-label="Fruit"><div role="option" aria-selected="false">Apple</div></div>
  ```

* Then the "Apple" option should be unselected

`@fails`
### Example: unselected, when it is, fails the opposite

* Given the page contains:

  ```html
  <div role="listbox" aria-label="Fruit"><div role="option" aria-selected="false">Apple</div></div>
  ```

* Then the "Apple" option should not be unselected

`@fails`
### Example: unselected, when it is not, fails

* Given the page contains:

  ```html
  <div role="listbox" aria-label="Fruit"><div role="option" aria-selected="true">Apple</div></div>
  ```

* Then the "Apple" option should be unselected

### Example: current, when it is

* Given the page contains:

  ```html
  <a href="/" aria-current="page">Home</a>
  ```

* Then the "Home" link should be current

`@fails`
### Example: current, when it is, fails the opposite

* Given the page contains:

  ```html
  <a href="/" aria-current="page">Home</a>
  ```

* Then the "Home" link should not be current

`@fails`
### Example: current, when it is not, fails

* Given the page contains:

  ```html
  <a href="/">Home</a>
  ```

* Then the "Home" link should be current

### Example: pressed, when it is

* Given the page contains:

  ```html
  <button aria-pressed="true">Bold</button>
  ```

* Then the "Bold" button should be pressed

`@fails`
### Example: pressed, when it is, fails the opposite

* Given the page contains:

  ```html
  <button aria-pressed="true">Bold</button>
  ```

* Then the "Bold" button should not be pressed

`@fails`
### Example: pressed, when it is not, fails

* Given the page contains:

  ```html
  <button aria-pressed="false">Bold</button>
  ```

* Then the "Bold" button should be pressed

### Example: unpressed, when it is

* Given the page contains:

  ```html
  <button aria-pressed="false">Bold</button>
  ```

* Then the "Bold" button should be unpressed

`@fails`
### Example: unpressed, when it is, fails the opposite

* Given the page contains:

  ```html
  <button aria-pressed="false">Bold</button>
  ```

* Then the "Bold" button should not be unpressed

`@fails`
### Example: unpressed, when it is not, fails

* Given the page contains:

  ```html
  <button aria-pressed="true">Bold</button>
  ```

* Then the "Bold" button should be unpressed

### Example: expanded, when it is

* Given the page contains:

  ```html
  <button aria-expanded="true">More</button>
  ```

* Then the "More" button should be expanded

`@fails`
### Example: expanded, when it is, fails the opposite

* Given the page contains:

  ```html
  <button aria-expanded="true">More</button>
  ```

* Then the "More" button should not be expanded

`@fails`
### Example: expanded, when it is not, fails

* Given the page contains:

  ```html
  <button aria-expanded="false">More</button>
  ```

* Then the "More" button should be expanded

### Example: collapsed, when it is

* Given the page contains:

  ```html
  <button aria-expanded="false">More</button>
  ```

* Then the "More" button should be collapsed

`@fails`
### Example: collapsed, when it is, fails the opposite

* Given the page contains:

  ```html
  <button aria-expanded="false">More</button>
  ```

* Then the "More" button should not be collapsed

`@fails`
### Example: collapsed, when it is not, fails

* Given the page contains:

  ```html
  <button aria-expanded="true">More</button>
  ```

* Then the "More" button should be collapsed

### Example: modal, when it is

* Given the page contains:

  ```html
  <div role="dialog" aria-modal="true" aria-label="Confirm">Sure?</div>
  ```

* Then the "Confirm" dialog should be modal

`@fails`
### Example: modal, when it is, fails the opposite

* Given the page contains:

  ```html
  <div role="dialog" aria-modal="true" aria-label="Confirm">Sure?</div>
  ```

* Then the "Confirm" dialog should not be modal

`@fails`
### Example: modal, when it is not, fails

* Given the page contains:

  ```html
  <div role="dialog" aria-label="Confirm">Sure?</div>
  ```

* Then the "Confirm" dialog should be modal

### Example: busy, when it is

* Given the page contains:

  ```html
  <div role="region" aria-label="Feed" aria-busy="true">x</div>
  ```

* Then the "Feed" region should be busy

`@fails`
### Example: busy, when it is, fails the opposite

* Given the page contains:

  ```html
  <div role="region" aria-label="Feed" aria-busy="true">x</div>
  ```

* Then the "Feed" region should not be busy

`@fails`
### Example: busy, when it is not, fails

* Given the page contains:

  ```html
  <div role="region" aria-label="Feed">x</div>
  ```

* Then the "Feed" region should be busy

### Example: open, when it is

* Given the page contains:

  ```html
  <details open><summary>More</summary>Text</details>
  ```

* Then the "details" element should be open

`@fails`
### Example: open, when it is, fails the opposite

* Given the page contains:

  ```html
  <details open><summary>More</summary>Text</details>
  ```

* Then the "details" element should not be open

`@fails`
### Example: open, when it is not, fails

* Given the page contains:

  ```html
  <details><summary>More</summary>Text</details>
  ```

* Then the "details" element should be open

### Example: closed, when it is

* Given the page contains:

  ```html
  <details><summary>More</summary>Text</details>
  ```

* Then the "details" element should be closed

`@fails`
### Example: closed, when it is, fails the opposite

* Given the page contains:

  ```html
  <details><summary>More</summary>Text</details>
  ```

* Then the "details" element should not be closed

`@fails`
### Example: closed, when it is not, fails

* Given the page contains:

  ```html
  <details open><summary>More</summary>Text</details>
  ```

* Then the "details" element should be closed

### Example: playing, when it is

* Given the page contains:

  ```html
  <audio aria-label="Clip" src="/long.wav"></audio>
  ```

* When I play the "Clip" audio
* And I wait for the "Clip" audio to be playing
* Then the "Clip" audio should be playing

`@fails`
### Example: playing, when it is, fails the opposite

* Given the page contains:

  ```html
  <audio aria-label="Clip" src="/long.wav"></audio>
  ```

* When I play the "Clip" audio
* And I wait for the "Clip" audio to be playing
* Then the "Clip" audio should not be playing

`@fails`
### Example: playing, when it is not, fails

* Given the page contains:

  ```html
  <audio aria-label="Clip" src="/long.wav"></audio>
  ```

* Then the "Clip" audio should be playing

### Example: paused, when it is

* Given the page contains:

  ```html
  <audio aria-label="Clip" src="/long.wav"></audio>
  ```

* Then the "Clip" audio should be paused

`@fails`
### Example: paused, when it is, fails the opposite

* Given the page contains:

  ```html
  <audio aria-label="Clip" src="/long.wav"></audio>
  ```

* Then the "Clip" audio should not be paused

`@fails`
### Example: paused, when it is not, fails

* Given the page contains:

  ```html
  <audio aria-label="Clip" src="/long.wav"></audio>
  ```

* When I play the "Clip" audio
* And I wait for the "Clip" audio to be playing
* Then the "Clip" audio should be paused

### Example: muted, when it is

* Given the page contains:

  ```html
  <audio aria-label="Clip" src="/long.wav" muted></audio>
  ```

* Then the "Clip" audio should be muted

`@fails`
### Example: muted, when it is, fails the opposite

* Given the page contains:

  ```html
  <audio aria-label="Clip" src="/long.wav" muted></audio>
  ```

* Then the "Clip" audio should not be muted

`@fails`
### Example: muted, when it is not, fails

* Given the page contains:

  ```html
  <audio aria-label="Clip" src="/long.wav"></audio>
  ```

* Then the "Clip" audio should be muted

### Example: unmuted, when it is

* Given the page contains:

  ```html
  <audio aria-label="Clip" src="/long.wav"></audio>
  ```

* Then the "Clip" audio should be unmuted

`@fails`
### Example: unmuted, when it is, fails the opposite

* Given the page contains:

  ```html
  <audio aria-label="Clip" src="/long.wav"></audio>
  ```

* Then the "Clip" audio should not be unmuted

`@fails`
### Example: unmuted, when it is not, fails

* Given the page contains:

  ```html
  <audio aria-label="Clip" src="/long.wav" muted></audio>
  ```

* Then the "Clip" audio should be unmuted

### Example: ended, when it is

* Given the page contains:

  ```html
  <audio aria-label="Clip" src="/short.wav"></audio>
  ```

* When I play the "Clip" audio
* And I wait for the "Clip" audio to be ended
* Then the "Clip" audio should be ended

`@fails`
### Example: ended, when it is, fails the opposite

* Given the page contains:

  ```html
  <audio aria-label="Clip" src="/short.wav"></audio>
  ```

* When I play the "Clip" audio
* And I wait for the "Clip" audio to be ended
* Then the "Clip" audio should not be ended

`@fails`
### Example: ended, when it is not, fails

* Given the page contains:

  ```html
  <audio aria-label="Clip" src="/short.wav"></audio>
  ```

* Then the "Clip" audio should be ended

### Example: focused, when it is

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* When I focus the "Name" textbox
* Then the "Name" textbox should be focused

`@fails`
### Example: focused, when it is, fails the opposite

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* When I focus the "Name" textbox
* Then the "Name" textbox should not be focused

`@fails`
### Example: focused, when it is not, fails

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* Then the "Name" textbox should be focused

### Example: unfocused, when it is

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* Then the "Name" textbox should be unfocused

`@fails`
### Example: unfocused, when it is, fails the opposite

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* Then the "Name" textbox should not be unfocused

`@fails`
### Example: unfocused, when it is not, fails

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* When I focus the "Name" textbox
* Then the "Name" textbox should be unfocused

### Example: in the viewport, when it is

* Given the page contains:

  ```html
  <button>Go</button>
  ```

* Then the "Go" button should be in the viewport

`@fails`
### Example: in the viewport, when it is, fails the opposite

* Given the page contains:

  ```html
  <button>Go</button>
  ```

* Then the "Go" button should not be in the viewport

`@fails`
### Example: in the viewport, when it is not, fails

* Given the page contains:

  ```html
  <div style="height: 8000px"></div><button>Go</button>
  ```

* Then the "Go" button should be in the viewport

### Example: out of the viewport, when it is

* Given the page contains:

  ```html
  <div style="height: 8000px"></div><button>Go</button>
  ```

* Then the "Go" button should be out of the viewport

`@fails`
### Example: out of the viewport, when it is, fails the opposite

* Given the page contains:

  ```html
  <div style="height: 8000px"></div><button>Go</button>
  ```

* Then the "Go" button should not be out of the viewport

`@fails`
### Example: out of the viewport, when it is not, fails

* Given the page contains:

  ```html
  <button>Go</button>
  ```

* Then the "Go" button should be out of the viewport

## Rule: Every other check fails the opposite way too

### Example: text on the page

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* Then "Hello" should be on the page

`@fails`
### Example: text on the page fails the opposite

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* Then "Hello" should not be on the page

### Example: an element on the page

* Given the page contains:

  ```html
  <button>Go</button>
  ```

* Then the "Go" button should be on the page

`@fails`
### Example: an element on the page fails the opposite

* Given the page contains:

  ```html
  <button>Go</button>
  ```

* Then the "Go" button should not be on the page

### Example: seeing an element

* Given the page contains:

  ```html
  <button>Go</button>
  ```

* Then I should see the "Go" button

`@fails`
### Example: seeing an element fails the opposite

* Given the page contains:

  ```html
  <button>Go</button>
  ```

* Then I should not see the "Go" button

### Example: text in a region

* Given the page contains:

  ```html
  <section aria-label="Intro">Hello</section>
  ```

* Then "Hello" should be in the "Intro" region

`@fails`
### Example: text in a region fails the opposite

* Given the page contains:

  ```html
  <section aria-label="Intro">Hello</section>
  ```

* Then "Hello" should not be in the "Intro" region

### Example: an element in a region

* Given the page contains:

  ```html
  <section aria-label="Intro"><button>Go</button></section>
  ```

* Then the "Go" button should be in the "Intro" region

`@fails`
### Example: an element in a region fails the opposite

* Given the page contains:

  ```html
  <section aria-label="Intro"><button>Go</button></section>
  ```

* Then the "Go" button should not be in the "Intro" region

### Example: a hidden element

* Given the page contains:

  ```html
  <button style="display: none">Go</button>
  ```

* Then a hidden "Go" button should exist

`@fails`
### Example: a hidden element fails the opposite

* Given the page contains:

  ```html
  <button style="display: none">Go</button>
  ```

* Then a hidden "Go" button should not exist

### Example: a count

* Given the page contains:

  ```html
  <button>Go</button><button>Go</button>
  ```

* Then 2 "Go" buttons should exist

`@fails`
### Example: a count fails the opposite

* Given the page contains:

  ```html
  <button>Go</button><button>Go</button>
  ```

* Then 2 "Go" buttons should not exist

### Example: a property by position

* Given the page contains:

  ```html
  <button>Go</button><button disabled>Go</button>
  ```

* Then the 2nd "Go" button should be disabled

`@fails`
### Example: a property by position fails the opposite

* Given the page contains:

  ```html
  <button>Go</button><button disabled>Go</button>
  ```

* Then the 2nd "Go" button should not be disabled

### Example: text by position

* Given the page contains:

  ```html
  <h2>One</h2><h2>Two</h2>
  ```

* Then the 2nd "h2" element should contain "Two"

`@fails`
### Example: text by position fails the opposite

* Given the page contains:

  ```html
  <h2>One</h2><h2>Two</h2>
  ```

* Then the 2nd "h2" element should not contain "Two"

### Example: an attribute

* Given the page contains:

  ```html
  <a href="/x" target="_blank">Docs</a>
  ```

* Then the "Docs" link should have the "target" attribute

`@fails`
### Example: an attribute fails the opposite

* Given the page contains:

  ```html
  <a href="/x" target="_blank">Docs</a>
  ```

* Then the "Docs" link should not have the "target" attribute

### Example: an attribute value

* Given the page contains:

  ```html
  <a href="/x" title="Hello">Docs</a>
  ```

* Then the "title" attribute of the "Docs" link should be "Hello"

`@fails`
### Example: an attribute value fails the opposite

* Given the page contains:

  ```html
  <a href="/x" title="Hello">Docs</a>
  ```

* Then the "title" attribute of the "Docs" link should not be "Hello"

### Example: a class

* Given the page contains:

  ```html
  <a href="/x" class="big">Docs</a>
  ```

* Then the "Docs" link should have the "big" class

`@fails`
### Example: a class fails the opposite

* Given the page contains:

  ```html
  <a href="/x" class="big">Docs</a>
  ```

* Then the "Docs" link should not have the "big" class

### Example: the title

* Given the page contains:

  ```html
  <title>Hello</title>
  ```

* Then the title should be "Hello"

`@fails`
### Example: the title fails the opposite

* Given the page contains:

  ```html
  <title>Hello</title>
  ```

* Then the title should not be "Hello"

### Example: the user agent

* Given the page contains:

  ```html
  <p>x</p>
  ```

* Then the user agent should contain "Mozilla"

`@fails`
### Example: the user agent fails the opposite

* Given the page contains:

  ```html
  <p>x</p>
  ```

* Then the user agent should not contain "Mozilla"

### Example: a metatag

* Given the page contains:

  ```html
  <meta name="description" content="Hello">
  ```

* Then the "description" metatag should be "Hello"

`@fails`
### Example: a metatag fails the opposite

* Given the page contains:

  ```html
  <meta name="description" content="Hello">
  ```

* Then the "description" metatag should not be "Hello"

### Example: the clipboard

* Given the page contains:

  ```html
  <p>x</p>
  ```

* When I copy "Hello" to the clipboard
* Then the clipboard should be "Hello"

`@fails`
### Example: the clipboard fails the opposite

* Given the page contains:

  ```html
  <p>x</p>
  ```

* When I copy "Hello" to the clipboard
* Then the clipboard should not be "Hello"

### Example: browser tabs

* Given the page contains:

  ```html
  <p>x</p>
  ```

* Then 1 browser tab should be open

`@fails`
### Example: browser tabs fails the opposite

* Given the page contains:

  ```html
  <p>x</p>
  ```

* Then 1 browser tab should not be open

### Example: a request by method

* Given the page contains:

  ```html
  <script>fetch('/api', { method: 'POST' })</script>
  ```

* Then a POST request to "/api" should have been made

`@fails`
### Example: a request by method fails the opposite

* Given the page contains:

  ```html
  <script>fetch('/api', { method: 'POST' })</script>
  ```

* Then a POST request to "/api" should not have been made

### Example: an answer

* Given the page contains:

  ```html
  <script>fetch('/status/201')</script>
  ```

* Then a request to "/status/201" should have returned 201

`@fails`
### Example: an answer fails the opposite

* Given the page contains:

  ```html
  <script>fetch('/status/201')</script>
  ```

* Then a request to "/status/201" should not have returned 201

### Example: an answer by method

* Given the page contains:

  ```html
  <script>fetch('/status/201', { method: 'POST' })</script>
  ```

* Then a POST request to "/status/201" should have returned 201

`@fails`
### Example: an answer by method fails the opposite

* Given the page contains:

  ```html
  <script>fetch('/status/201', { method: 'POST' })</script>
  ```

* Then a POST request to "/status/201" should not have returned 201

### Example: a browser dialog

* Given the page contains:

  ```html
  <button onclick="alert('Hello')">Go</button>
  ```

* When I click the "Go" button
* Then the browser alert should be open
* And the browser alert should be "Hello"
* When I accept the browser alert

`@fails`
### Example: an open browser dialog fails the opposite

* Given the page contains:

  ```html
  <button onclick="alert('Hello')">Go</button>
  ```

* When I click the "Go" button
* Then the browser alert should not be open
* When I accept the browser alert

`@fails`
### Example: a browser dialog's text fails the opposite

* Given the page contains:

  ```html
  <button onclick="alert('Hello')">Go</button>
  ```

* When I click the "Go" button
* Then the browser alert should not be "Hello"
* When I accept the browser alert

### Example: another kind of browser dialog isn't open

* Given the page contains:

  ```html
  <button onclick="alert('Hello')">Go</button>
  ```

* When I click the "Go" button
* Then the browser confirm should not be open
* When I accept the browser alert

`@fails`
### Example: another kind of browser dialog has no text

* Given the page contains:

  ```html
  <button onclick="alert('Hello')">Go</button>
  ```

* When I click the "Go" button
* Then the browser confirm should contain "Hello"
* When I accept the browser alert

### Example: the right kind of browser dialog can be dismissed

* Given the page contains:

  ```html
  <button onclick="alert('Hello')">Go</button>
  ```

* When I click the "Go" button
* And I dismiss the browser alert
* Then the browser alert should not be open

`@fails`
### Example: another kind of browser dialog can't be dismissed

* Given the page contains:

  ```html
  <button onclick="alert('Hello')">Go</button>
  ```

* When I click the "Go" button
* And I dismiss the browser confirm
