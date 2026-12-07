# Feature: Modal

**Modal** means a dialog blocks the rest of the page until it's dealt with.

- **Words:** `modal`
- **ARIA property:** `aria-modal`
- **Sources:** [WAI-ARIA `aria-modal`](https://www.w3.org/TR/wai-aria-1.2/#aria-modal)

## Rule: A dialog says whether it is modal

### Example: aria-modal

* Given the page contains:

  ```html
  <div role="dialog" aria-modal="true" aria-label="Ask">x</div>
  ```

* Then the "Ask" dialog should be modal

### Example: showModal

* Given the page contains:

  ```html
  <dialog id="d" aria-label="Ask">x</dialog><script>d.showModal()</script>
  ```

* Then the "Ask" dialog should be modal

### Example: neither

* Given the page contains:

  ```html
  <div role="dialog" aria-label="Ask">x</div>
  ```

* Then the "Ask" dialog should not be modal

`@fails`
### Example: not modal fails

* Given the page contains:

  ```html
  <div role="dialog" aria-label="Ask">x</div>
  ```

* Then the "Ask" dialog should be modal
