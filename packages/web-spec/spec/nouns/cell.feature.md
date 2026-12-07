# Feature: Cell

A **cell** is one box in a table. A **columnheader** or **rowheader** is one that labels its column or row, and a **gridcell** is one in an interactive grid.

- **ARIA roles:** `cell`, `columnheader`, `rowheader`, `gridcell`
- **HTML:** `<td>`, `<th>`
- **Sources:** [WAI-ARIA `cell`](https://www.w3.org/TR/wai-aria-1.2/#cell)

## Rule: Cells are found by their text

### Example: a data cell

* Given the page contains:

  ```html
  <table><tr><td>Ann</td></tr></table>
  ```

* Then the "Ann" cell should be visible

### Example: a column header

* Given the page contains:

  ```html
  <table><thead><tr><th>Name</th></tr></thead><tbody><tr><td>Ann</td></tr></tbody></table>
  ```

* Then the "Name" columnheader should be visible

### Example: a row header

* Given the page contains:

  ```html
  <table><tr><th scope="row">Total</th><td>5</td></tr></table>
  ```

* Then the "Total" rowheader should be visible

### Example: a grid cell

* Given the page contains:

  ```html
  <div role="grid"><div role="row"><div role="gridcell">Ann</div></div></div>
  ```

* Then the "Ann" gridcell should be visible

## Rule: Their text can be compared

### Example: all of it

* Given the page contains:

  ```html
  <table><tr><td>Ann</td></tr></table>
  ```

* Then the "Ann" cell should be "Ann"

### Example: counting

* Given the page contains:

  ```html
  <table><tr><td>Ann</td><td>Ann</td></tr></table>
  ```

* Then 2 "Ann" cells should exist
