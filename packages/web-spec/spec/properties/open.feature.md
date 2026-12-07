# Feature: Open

**Open** means an element that can open is showing its contents, and **closed** means it isn't. It applies to `<details>`, `<dialog>` and popovers. Menus and disclosures built with ARIA use `expanded`.

- **Words:** `open`, `closed`
- **HTML:** `<details>`, `<summary>`
- **DOM events:** `toggle`, `beforetoggle`, `close`, `cancel`
- **Sources:** [HTML `details`](https://html.spec.whatwg.org/multipage/interactive-elements.html#the-details-element), [HTML popover](https://html.spec.whatwg.org/multipage/popover.html)

## Rule: Details can be open or closed

### Example: open

* Given the page contains:

  ```html
  <details open><summary>More</summary><p>x</p></details>
  ```

* Then the "details" element should be open
* And the "details" element should not be closed

### Example: closed

* Given the page contains:

  ```html
  <details><summary>More</summary><p>x</p></details>
  ```

* Then the "details" element should be closed
* And the "details" element should not be open

### Example: clicking its summary

* Given the page contains:

  ```html
  <details><summary>More</summary><p>Inside</p></details>
  ```

* When I click "More"
* Then the "details" element should be open
* And I should see "Inside"

### Example: the page is told

* Given the page contains:

  ```html
  <details ontoggle="log.textContent = 'toggled'"><summary>More</summary></details><p id="log"></p>
  ```

* When I click "More"
* Then I should see "toggled"

## Rule: Dialogs and popovers too

### Example: a dialog

* Given the page contains:

  ```html
  <dialog open aria-label="Ask">x</dialog>
  ```

* Then the "Ask" dialog should be open

### Example: a closed dialog

* Given the page contains:

  ```html
  <dialog aria-label="Ask">x</dialog>
  ```

* Then the "Ask" dialog should be closed

### Example: a dialog tells the page it closed

* Given the page contains:

  ```html
  <dialog id="d" open aria-label="Ask" onclose="log.textContent = 'gone'"><button onclick="d.close()">OK</button></dialog><p id="log"></p>
  ```

* When I click the "OK" button
* Then I should see "gone"

### Example: a popover

* Given the page contains:

  ```html
  <button popovertarget="p">Show</button><div id="p" popover>Tip</div>
  ```

* Then the "#p" element should be closed
* When I click the "Show" button
* Then the "#p" element should be open

## Rule: It fails on anything else

`@fails`
### Example: a heading

* Given the page contains:

  ```html
  <h1>Title</h1>
  ```

* Then the "Title" heading should be open

`@fails`
### Example: closed isn't open

* Given the page contains:

  ```html
  <dialog aria-label="Ask">x</dialog>
  ```

* Then the "Ask" dialog should be open
