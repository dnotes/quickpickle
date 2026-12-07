# Feature: Paragraph

A **paragraph** is a block of text.

- **ARIA role:** `paragraph`
- **HTML:** `<p>`
- **Sources:** [WAI-ARIA `paragraph`](https://www.w3.org/TR/wai-aria-1.2/#paragraph)

## Rule: A paragraph is found by its text

### Example: a paragraph

* Given the page contains:

  ```html
  <p>Hello there</p>
  ```

* Then the "Hello" paragraph should be visible

### Example: its text can be compared

* Given the page contains:

  ```html
  <p>Hello there</p>
  ```

* Then the "Hello" paragraph should contain "there"

### Example: counting

* Given the page contains:

  ```html
  <p>Hello one</p><p>Hello two</p>
  ```

* Then 2 "Hello" paragraphs should exist
