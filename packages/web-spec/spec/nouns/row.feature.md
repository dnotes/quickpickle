# Feature: Row

A **row** is a line of cells in a table. A **rowgroup** is a set of rows, like the table's head or body.

- **ARIA roles:** `row`, `rowgroup`
- **HTML:** `<tr>`, `<thead>`, `<tbody>`, `<tfoot>`
- **Sources:** [WAI-ARIA `row`](https://www.w3.org/TR/wai-aria-1.2/#row)

## Rule: A row is found by its text

### Example: a row

* Given the page contains:

  ```html
  <table><tr><td>Ann</td><td>30</td></tr></table>
  ```

* Then the "Ann" row should be visible

### Example: text in a row

* Given the page contains:

  ```html
  <table><tr><td>Ann</td><td>30</td></tr><tr><td>Bob</td><td>40</td></tr></table>
  ```

* Then "30" should be in the "Ann" row
* And "40" should not be in the "Ann" row

### Example: a button in a row

* Given the page contains:

  ```html
  <table><tr><td>Ann</td><td><button onclick="document.title = 'Ann'">Edit</button></td></tr><tr><td>Bob</td><td><button onclick="document.title = 'Bob'">Edit</button></td></tr></table>
  ```

* When I click the "Edit" button in the "Bob" row
* Then the title should be "Bob"

### Example: by position

* Given the page contains:

  ```html
  <table><tr><td>A row</td></tr><tr><td>Another row</td></tr></table>
  ```

* Then the last "row" row should contain "Another"

## Rule: Rows can be grouped

### Example: a table head and body

* Given the page contains:

  ```html
  <table><thead><tr><th>Name</th></tr></thead><tbody><tr><td>Ann</td></tr></tbody><tfoot><tr><td>End</td></tr></tfoot></table>
  ```

* Then the "Name" rowgroup should exist
* And the "Ann" rowgroup should exist
* And the "End" rowgroup should exist
