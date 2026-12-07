# Feature: Pressed

**Pressed** means a toggle button is on, like a Bold button. **Unpressed** means it's off.

- **Words:** `pressed`, `unpressed`
- **ARIA state:** `aria-pressed`
- **Sources:** [WAI-ARIA `aria-pressed`](https://www.w3.org/TR/wai-aria-1.2/#aria-pressed)

## Rule: A toggle button says which it is

### Example: pressed

* Given the page contains:

  ```html
  <button aria-pressed="true">Bold</button>
  ```

* Then the "Bold" button should be pressed
* And the "Bold" button should not be unpressed

### Example: unpressed

* Given the page contains:

  ```html
  <button aria-pressed="false">Bold</button>
  ```

* Then the "Bold" button should be unpressed
* And the "Bold" button should not be pressed

### Example: clicking

* Given the page contains:

  ```html
  <button aria-pressed="false" onclick="this.setAttribute('aria-pressed', 'true')">Bold</button>
  ```

* When I click the "Bold" button
* Then the "Bold" button should be pressed

`@fails`
### Example: unpressed fails

* Given the page contains:

  ```html
  <button aria-pressed="false">Bold</button>
  ```

* Then the "Bold" button should be pressed

`@fails`
### Example: a heading can't be pressed

* Given the page contains:

  ```html
  <h1>Bold</h1>
  ```

* Then the "Bold" heading should be pressed
