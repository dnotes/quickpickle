# Feature: Separator

A **separator** is a line between sections. One that can be focused and moved is a **window splitter**.

- **ARIA role:** `separator`
- **HTML:** `<hr>`
- **Pattern:** `windowsplitter`
- **Sources:** [WAI-ARIA `separator`](https://www.w3.org/TR/wai-aria-1.2/#separator)

## Rule: A separator is found by its label

### Example: a horizontal rule

* Given the page contains:

  ```html
  <hr aria-label="Divider">
  ```

* Then the "Divider" separator should be visible

### Example: an element with the role

* Given the page contains:

  ```html
  <div role="separator" aria-label="Divider">x</div>
  ```

* Then the "Divider" separator should be visible

### Example: a window splitter has a value

* Given the page contains:

  ```html
  <div role="separator" aria-label="Panes" aria-valuenow="40" tabindex="0">x</div>
  ```

* Then the "Panes" separator should be "40"
