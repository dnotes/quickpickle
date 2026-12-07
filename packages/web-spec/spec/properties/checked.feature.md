# Feature: Checked

**Checked** means ticked or switched on, and **unchecked** means off. **Indeterminate** means neither, like a "select all" box when only some are selected.

- **Words:** `checked`, `unchecked`, `indeterminate`
- **ARIA state:** `aria-checked`
- **Sources:** [WAI-ARIA `aria-checked`](https://www.w3.org/TR/wai-aria-1.2/#aria-checked)

## Rule: It applies to anything with a checked state

### Example: a checkbox

* Given the page contains:

  ```html
  <label><input type="checkbox" checked>A</label>
  ```

* Then the "A" checkbox should be checked

### Example: a radio

* Given the page contains:

  ```html
  <label><input type="radio" checked>A</label>
  ```

* Then the "A" radio should be checked

### Example: a switch

* Given the page contains:

  ```html
  <div role="switch" aria-checked="true" tabindex="0" aria-label="A">x</div>
  ```

* Then the "A" switch should be checked

### Example: a tree item

* Given the page contains:

  ```html
  <ul role="tree"><li role="treeitem" aria-checked="true" aria-selected="false">A</li></ul>
  ```

* Then the "A" treeitem should be checked

### Example: a menu item

* Given the page contains:

  ```html
  <div role="menu"><div role="menuitemcheckbox" aria-checked="true" tabindex="0">A</div></div>
  ```

* Then the "A" menuitemcheckbox should be checked

## Rule: aria-checked has three values

### Example: true

* Given the page contains:

  ```html
  <div role="checkbox" aria-checked="true" tabindex="0" aria-label="A">x</div>
  ```

* Then the "A" checkbox should be checked

### Example: false

* Given the page contains:

  ```html
  <div role="checkbox" aria-checked="false" tabindex="0" aria-label="A">x</div>
  ```

* Then the "A" checkbox should be unchecked

### Example: mixed

* Given the page contains:

  ```html
  <div role="checkbox" aria-checked="mixed" tabindex="0" aria-label="A">x</div>
  ```

* Then the "A" checkbox should be indeterminate
* And the "A" checkbox should not be checked

### Example: a tree item, partly selected

* Given the page contains:

  ```html
  <ul role="tree"><li role="treeitem" aria-checked="mixed" aria-selected="false">A</li></ul>
  ```

* Then the "A" treeitem should be indeterminate

## Rule: It fails on anything without one

`@fails`
### Example: checked

* Given the page contains:

  ```html
  <h1>A</h1>
  ```

* Then the "A" heading should be checked

`@fails`
### Example: unchecked

* Given the page contains:

  ```html
  <h1>A</h1>
  ```

* Then the "A" heading should be unchecked

`@fails`
### Example: a button

* Given the page contains:

  ```html
  <button>A</button>
  ```

* Then the "A" button should be unchecked

`@fails`
### Example: no match

* Given the page contains:

  ```html
  <p>Nothing here</p>
  ```

* Then the "A" checkbox should be unchecked
