# Feature: Table

A **table** shows information in rows and columns.

- **ARIA role:** `table`
- **HTML:** `<table>`, `<colgroup>`, `<col>`
- **Pattern:** `table`
- **Sources:** [WAI-ARIA `table`](https://www.w3.org/TR/wai-aria-1.2/#table)

## Rule: A table is found by its name or text

### Example: a label

* Given the page contains:

  ```html
  <table aria-label="People"><tr><td>Ann</td></tr></table>
  ```

* Then the "People" table should be visible

### Example: a caption

* Given the page contains:

  ```html
  <table><caption>People</caption><tr><td>Ann</td></tr></table>
  ```

* Then the "People" table should be visible

### Example: its text

* Given the page contains:

  ```html
  <table><tr><td>Ann</td></tr></table>
  ```

* Then the "Ann" table should be visible

### Example: column definitions don't change it

* Given the page contains:

  ```html
  <table aria-label="People"><colgroup><col><col></colgroup><tr><td>A</td><td>B</td></tr></table>
  ```

* Then the "People" table should be visible

### Example: nothing matches

* Given the page contains:

  ```html
  <p>Ann</p>
  ```

* Then the "Ann" table should not exist

## Rule: Things in a table can be picked out

### Example: text

* Given the page contains:

  ```html
  <table aria-label="People"><tr><td>Ann</td></tr></table>
  ```

* Then "Ann" should be in the "People" table

### Example: counting rows

* Given the page contains:

  ```html
  <table aria-label="People"><tr><td>A row</td></tr><tr><td>A row</td></tr></table>
  ```

* Then 2 "A row" rows should exist
