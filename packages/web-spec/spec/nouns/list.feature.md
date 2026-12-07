# Feature: List

A **list** is a set of related items, and each one is a **listitem**.

- **ARIA roles:** `list`, `listitem`
- **HTML:** `<ul>`, `<ol>`, `<menu>`, `<li>`
- **Sources:** [WAI-ARIA `list`](https://www.w3.org/TR/wai-aria-1.2/#list)

## Rule: Lists are found by their label or text

### Example: a bulleted list

* Given the page contains:

  ```html
  <ul aria-label="Tasks"><li>One</li></ul>
  ```

* Then the "Tasks" list should be visible

### Example: a numbered list

* Given the page contains:

  ```html
  <ol aria-label="Steps"><li>One</li></ol>
  ```

* Then the "Steps" list should be visible

### Example: a menu element is a list

* Given the page contains:

  ```html
  <menu aria-label="Tools"><li>One</li></menu>
  ```

* Then the "Tools" list should be visible

### Example: by text

* Given the page contains:

  ```html
  <ul><li>One</li></ul>
  ```

* Then the "One" list should be visible

## Rule: Items are found by their text

### Example: an item

* Given the page contains:

  ```html
  <ul><li>One</li></ul>
  ```

* Then the "One" listitem should be visible

### Example: an exact match wins

* Given the page contains:

  ```html
  <ul><li class="long">One more</li><li class="short">One</li></ul>
  ```

* Then the "One" listitem should have the "short" class

### Example: counting

* Given the page contains:

  ```html
  <ul><li>Task one</li><li>Task two</li><li>Other</li></ul>
  ```

* Then 2 "Task" listitems should exist

### Example: by position

* Given the page contains:

  ```html
  <ul><li>Task one</li><li>Task two</li></ul>
  ```

* Then the 2nd "Task" listitem should contain "two"
* And the last "Task" listitem should contain "two"

### Example: an item in a list

* Given the page contains:

  ```html
  <ul aria-label="Tasks"><li>One</li></ul>
  ```

* Then the "One" listitem should be in the "Tasks" list
