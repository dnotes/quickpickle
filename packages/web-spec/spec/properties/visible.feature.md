# Feature: Visible

**Visible** means displayed on the page, and **hidden** means not. They are exact opposites, so something that doesn't exist at all is hidden.

- **Words:** `visible`, `hidden`
- **ARIA state:** `aria-hidden`
- **Sources:** [WAI-ARIA `aria-hidden`](https://www.w3.org/TR/wai-aria-1.2/#aria-hidden)

## Rule: Visible and hidden are opposites

### Example: displayed

* Given the page contains:

  ```html
  <button>Save</button>
  ```

* Then the "Save" button should be visible
* And the "Save" button should not be hidden

### Example: not displayed

* Given the page contains:

  ```html
  <button style="display: none">Save</button>
  ```

* Then the "Save" button should be hidden
* And the "Save" button should not be visible

### Example: absent

* Given the page contains:

  ```html
  <p>Nothing here</p>
  ```

* Then the "Save" button should be hidden
* And the "Save" button should not be visible

`@fails`
### Example: displayed fails hidden

* Given the page contains:

  ```html
  <button>Save</button>
  ```

* Then the "Save" button should be hidden

`@fails`
### Example: absent fails visible

* Given the page contains:

  ```html
  <p>Nothing here</p>
  ```

* Then the "Save" button should be visible

## Rule: Existing is a different question

### Example: displayed

* Given the page contains:

  ```html
  <button>Save</button>
  ```

* Then the "Save" button should exist
* And a hidden "Save" button should not exist

### Example: not displayed

* Given the page contains:

  ```html
  <button style="display: none">Save</button>
  ```

* Then the "Save" button should exist
* And a hidden "Save" button should exist

### Example: absent

* Given the page contains:

  ```html
  <p>Nothing here</p>
  ```

* Then the "Save" button should not exist
* And a hidden "Save" button should not exist

`@fails`
### Example: a displayed button fails should not exist

* Given the page contains:

  ```html
  <button>Save</button>
  ```

* Then the "Save" button should not exist

`@fails`
### Example: an absent button fails should exist

* Given the page contains:

  ```html
  <p>Nothing here</p>
  ```

* Then the "Save" button should exist

`@fails`
### Example: a displayed button fails a hidden one

* Given the page contains:

  ```html
  <button>Save</button>
  ```

* Then a hidden "Save" button should exist

## Rule: There are many ways to hide something

### Example: display: none

* Given the page contains:

  ```html
  <button style="display: none">Save</button>
  ```

* Then the "Save" button should be hidden
* And the "Save" button should exist

### Example: visibility: hidden

* Given the page contains:

  ```html
  <button style="visibility: hidden">Save</button>
  ```

* Then the "Save" button should be hidden
* And the "Save" button should exist

### Example: the hidden attribute

* Given the page contains:

  ```html
  <button hidden>Save</button>
  ```

* Then the "Save" button should be hidden
* And the "Save" button should exist

### Example: inside something hidden

* Given the page contains:

  ```html
  <div style="display: none"><button>Save</button></div>
  ```

* Then the "Save" button should be hidden
* And the "Save" button should exist

## Rule: aria-hidden doesn't hide anything on screen

### Example: displayed, with aria-hidden

It hides the button from screen readers, but it's still on the screen.

* Given the page contains:

  ```html
  <div aria-hidden="true"><button>Save</button></div>
  ```

* Then the "Save" button should be visible

## Rule: It waits for things to change

### Example: appearing

* Given the page contains:

  ```html
  <button hidden id="b">Save</button><script>setTimeout(() => b.hidden = false, 200)</script>
  ```

* Then the "Save" button should be visible

### Example: disappearing

* Given the page contains:

  ```html
  <button id="b">Save</button><script>setTimeout(() => b.hidden = true, 200)</script>
  ```

* Then the "Save" button should be hidden

### Example: being removed

* Given the page contains:

  ```html
  <button id="b">Save</button><script>setTimeout(() => b.remove(), 200)</script>
  ```

* Then the "Save" button should be hidden
* And the "Save" button should not exist
