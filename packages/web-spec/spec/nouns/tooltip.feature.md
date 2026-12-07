# Feature: Tooltip

A **tooltip** is a small description that appears when a user hovers over or focuses an element.

- **ARIA role:** `tooltip`
- **Pattern:** `tooltip`
- **Sources:** [WAI-ARIA `tooltip`](https://www.w3.org/TR/wai-aria-1.2/#tooltip)

## Rule: A tooltip appears on demand

### Example: on hover

* Given the page contains:

  ```html
  <style>#t { display: none } button:hover + #t { display: block }</style>
  <button>Help</button><div id="t" role="tooltip">More info</div>
  ```

* Then the "More info" tooltip should be hidden
* When I hover over the "Help" button
* Then the "More info" tooltip should be visible

### Example: on focus

* Given the page contains:

  ```html
  <style>#t { display: none } button:focus + #t { display: block }</style>
  <button>Help</button><div id="t" role="tooltip">More info</div>
  ```

* When I focus the "Help" button
* Then the "More info" tooltip should be visible

### Example: it can leave again

* Given the page contains:

  ```html
  <style>#t { display: none } button:hover + #t { display: block }</style>
  <button>Help</button><div id="t" role="tooltip">More info</div><button>Other</button>
  ```

* When I hover over the "Help" button
* And I hover over the "Other" button
* Then the "More info" tooltip should be hidden
