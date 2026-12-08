# Feature: Click

To **click** is to press and release a pointer button on an element.

- **Words:** `click`
- **DOM events:** `pointerdown`, `mousedown`, `pointerup`, `mouseup`, `click`, `dblclick`, `contextmenu`, `auxclick`
- **Variants:** a double-click ends with `dblclick`, a right-click fires `contextmenu`, and a middle-click fires `auxclick`. All of them can be used with modifier keys
- **Sources:** [UI Events](https://www.w3.org/TR/uievents/#events-mouse-types), [Pointer Events](https://www.w3.org/TR/pointerevents/)

## Rule: A click sends the full sequence of events, in order

### Example: a click

* Given the page contains:

  ```html
  <button id="b">Go</button>
  <p id="log"></p>
  <script>
    for (const type of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'])
      b.addEventListener(type, () => log.textContent += type + ' ')
  </script>
  ```

* When I click the "Go" button
* Then I should see "pointerdown mousedown pointerup mouseup click"

### Example: a double-click

* Given the page contains:

  ```html
  <button id="b">Go</button>
  <p id="log"></p>
  <script>
    for (const type of ['click', 'dblclick'])
      b.addEventListener(type, () => log.textContent += type + ' ')
  </script>
  ```

* When I double-click the "Go" button
* Then I should see "click click dblclick"

### Example: a right-click opens the context menu, and is not a click

* Given the page contains:

  ```html
  <button id="b">Go</button>
  <p id="log"></p>
  <script>
    for (const type of ['click', 'contextmenu'])
      b.addEventListener(type, (e) => { e.preventDefault(); log.textContent += type + ' ' })
  </script>
  ```

* When I right-click the "Go" button
* Then I should see "contextmenu"
* And I should not see "click"

### Example: modifier keys are held during the click

* Given the page contains:

  ```html
  <button onclick="log.textContent = event.shiftKey ? 'with shift' : 'without shift'">Go</button>
  <p id="log"></p>
  ```

* When I Shift-click the "Go" button
* Then I should see "with shift"

## Rule: A click happens the way a user's would

### Example: an element far down the page is scrolled to first

* Given the page contains:

  ```html
  <button style="margin-top: 5000px" onclick="document.title = 'clicked'">Go</button>
  ```

* When I click the "Go" button
* Then the title should be "clicked"

### Example: a click waits for an element that appears late

* Given the page contains:

  ```html
  <script>
    setTimeout(() => document.body.insertAdjacentHTML('beforeend',
      `<button onclick="document.title = 'clicked'">Late</button>`), 200)
  </script>
  ```

* When I click the "Late" button
* Then the title should be "clicked"

### Example: an element that isn't covered can be clicked

* Given the page contains:

  ```html
  <button onclick="document.title = 'clicked'">Go</button>
  ```

* When I click the "Go" button
* Then the title should be "clicked"

`@fails`
### Example: an element covered by another element can't be clicked

* Given the page contains:

  ```html
  <button onclick="document.title = 'clicked'">Go</button>
  <div style="position: fixed; inset: 0; background: white"></div>
  ```

* When I click the "Go" button

## Rule: Clicking something that can't be clicked fails the step

`@fails`
### Example: no matching element

* Given the page contains:

  ```html
  <p>Nothing here</p>
  ```

* When I click the "Go" button

`@fails`
### Example: the element is disabled

* Given the page contains:

  ```html
  <button disabled>Go</button>
  ```

* When I click the "Go" button

## Rule: A click can look in part of the page

### Example: text in a region

* Given the page contains:

  ```html
  <section aria-label="Intro"><button onclick="log.textContent = 'intro'">Save</button></section>
  <section aria-label="Outro"><button onclick="log.textContent = 'outro'">Save</button></section>
  <p id="log"></p>
  ```

* When I click "Save" in the "Outro" region
* Then "outro" should be on the page
* And "intro" should not be on the page

`@fails`
### Example: text outside the region fails

* Given the page contains:

  ```html
  <section aria-label="Intro"><button>Save</button></section>
  <section aria-label="Outro">Nothing here</section>
  ```

* When I click "Save" in the "Outro" region

## Rule: Any kind of click works in every step

### Example: by text

* Given the page contains:

  ```html
  <button ondblclick="log.textContent = 'double'">Save</button><p id="log"></p>
  ```

* When I double-click "Save"
* Then I should see "double"

### Example: by text in a region

* Given the page contains:

  ```html
  <section aria-label="Intro"><button ondblclick="log.textContent = 'double'">Save</button></section><p id="log"></p>
  ```

* When I double-click "Save" in the "Intro" region
* Then I should see "double"

### Example: by name in a region

* Given the page contains:

  ```html
  <section aria-label="Intro"><button ondblclick="log.textContent = 'double'">Save</button></section><p id="log"></p>
  ```

* When I double-click the "Save" button in the "Intro" region
* Then I should see "double"

### Example: by position

* Given the page contains:

  ```html
  <button ondblclick="log.textContent = 'double'">Save</button><p id="log"></p>
  ```

* When I double-click the first "Save" button
* Then I should see "double"
