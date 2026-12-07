# Feature: Scrollbar

A **scrollbar** here means a custom one with the ARIA role. The browser's own scrollbars aren't elements, so `I scroll` is how to use those.

- **ARIA role:** `scrollbar`
- **Sources:** [WAI-ARIA `scrollbar`](https://www.w3.org/TR/wai-aria-1.2/#scrollbar)

## Rule: A custom scrollbar has a value

### Example: by its label

* Given the page contains:

  ```html
  <div role="scrollbar" aria-label="Pages" aria-controls="x" aria-valuenow="30" tabindex="0">x</div>
  ```

* Then the "Pages" scrollbar should be visible
* And the "Pages" scrollbar should be "30"

### Example: the browser's own isn't an element

* Given the page contains:

  ```html
  <div style="height: 5000px">Tall</div>
  ```

* Then the "Tall" scrollbar should not exist
