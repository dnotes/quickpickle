# Feature: Clickable

**Clickable** means a user could click it right now: it's visible, enabled and not covered by anything else.

- **Words:** `clickable`
- **Sources:** none: this is defined by the spec

## Rule: It checks what a click would need

### Example: a free button

* Given the page contains:

  ```html
  <button>Save</button>
  ```

* Then the "Save" button should be clickable

### Example: a disabled button

* Given the page contains:

  ```html
  <button disabled>Save</button>
  ```

* Then the "Save" button should not be clickable

### Example: a covered button

* Given the page contains:

  ```html
  <button>Save</button><div style="position: fixed; inset: 0; background: white"></div>
  ```

* Then the "Save" button should not be clickable

### Example: a hidden button

* Given the page contains:

  ```html
  <button hidden>Save</button>
  ```

* Then the "Save" button should not be clickable

### Example: it can become clickable

* Given the page contains:

  ```html
  <button disabled id="b">Save</button><script>setTimeout(() => b.disabled = false, 200)</script>
  ```

* Then the "Save" button should be clickable

`@fails`
### Example: a covered button fails

* Given the page contains:

  ```html
  <button>Save</button><div style="position: fixed; inset: 0; background: white"></div>
  ```

* Then the "Save" button should be clickable

`@fails`
### Example: a typo fails

* Given the page contains:

  ```html
  <button>Save</button>
  ```

* Then the "Save" butn should not be clickable
