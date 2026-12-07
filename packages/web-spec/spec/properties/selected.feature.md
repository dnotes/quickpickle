# Feature: Selected

**Selected** means this is a current choice in a set, and **unselected** means it isn't.

- **Words:** `selected`, `unselected`
- **ARIA state:** `aria-selected`
- **Sources:** [WAI-ARIA `aria-selected`](https://www.w3.org/TR/wai-aria-1.2/#aria-selected)

## Rule: Choices say which they are

### Example: a native option

* Given the page contains:

  ```html
  <label for="c">Color</label><select id="c" size="2"><option selected>Red</option><option>Blue</option></select>
  ```

* Then the "Red" option should be selected
* And the "Blue" option should be unselected

### Example: a custom option

* Given the page contains:

  ```html
  <div role="listbox" aria-label="C"><div role="option" aria-selected="true">Red</div></div>
  ```

* Then the "Red" option should be selected

### Example: a tab

* Given the page contains:

  ```html
  <div role="tablist"><div role="tab" aria-selected="true">One</div><div role="tab" aria-selected="false">Two</div></div>
  ```

* Then the "One" tab should be selected
* And the "Two" tab should be unselected

### Example: a tree item

* Given the page contains:

  ```html
  <ul role="tree"><li role="treeitem" aria-selected="true">One</li></ul>
  ```

* Then the "One" treeitem should be selected

`@fails`
### Example: unselected fails

* Given the page contains:

  ```html
  <div role="tablist"><div role="tab" aria-selected="false">One</div></div>
  ```

* Then the "One" tab should be selected
