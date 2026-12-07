# Feature: Status

A **status** is a message that updates quietly, like "Saved". A **log** is a running list of them, and a **timer** counts time.

- **ARIA roles:** `status`, `log`, `timer`
- **HTML:** `<output>`
- **Sources:** [WAI-ARIA `status`](https://www.w3.org/TR/wai-aria-1.2/#status)

## Rule: They are found by their text

### Example: a status

* Given the page contains:

  ```html
  <div role="status">Ready</div>
  ```

* Then the "Ready" status should be visible

### Example: an output element is a status

* Given the page contains:

  ```html
  <output>Ready</output>
  ```

* Then the "Ready" status should be visible

### Example: a log

* Given the page contains:

  ```html
  <div role="log" aria-label="Chat">Hi</div>
  ```

* Then the "Chat" log should be visible
* And "Hi" should be in the "Chat" log

### Example: a timer

* Given the page contains:

  ```html
  <div role="timer" aria-label="Clock">1:00</div>
  ```

* Then the "Clock" timer should contain "1:00"

## Rule: It can change

### Example: a new message

* Given the page contains:

  ```html
  <div role="status" id="s">Saving</div><script>setTimeout(() => s.textContent = 'Saved', 200)</script>
  ```

* Then the "Saved" status should be visible
