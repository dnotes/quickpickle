# Feature: Grid

A **grid** is a table a user can move around with the keyboard, like a spreadsheet.

- **ARIA role:** `grid`
- **Pattern:** `grid`
- **Sources:** [WAI-ARIA `grid`](https://www.w3.org/TR/wai-aria-1.2/#grid)

## Rule: A grid is found by its label or text

### Example: a label

* Given the page contains:

  ```html
  <div role="grid" aria-label="Sheet"><div role="row"><div role="gridcell">A</div></div></div>
  ```

* Then the "Sheet" grid should be visible
* And the "A" gridcell should be in the "Sheet" grid

### Example: a table with the role

* Given the page contains:

  ```html
  <table role="grid" aria-label="Sheet"><tr><td>A</td></tr></table>
  ```

* Then the "Sheet" grid should be visible

### Example: a plain table is not a grid

* Given the page contains:

  ```html
  <table aria-label="Sheet"><tr><td>A</td></tr></table>
  ```

* Then the "Sheet" grid should not exist
