# Feature: Tree

A **tree** is a list whose items can open to show more items, like folders. Each one is a **treeitem**, and a **treegrid** is a tree with columns.

- **ARIA roles:** `tree`, `treeitem`, `treegrid`
- **Patterns:** `treeview`, `treegrid`
- **Sources:** [WAI-ARIA `tree`](https://www.w3.org/TR/wai-aria-1.2/#tree)

## Rule: Trees are found by their label

### Example: a tree

* Given the page contains:

  ```html
  <ul role="tree" aria-label="Files">
    <li role="treeitem" aria-expanded="true" aria-selected="true">src
      <ul role="group"><li role="treeitem" aria-selected="false">main.ts</li></ul>
    </li>
    <li role="treeitem" aria-expanded="false" aria-selected="false">lib</li>
  </ul>
  ```

* Then the "Files" tree should be visible
* And the "main.ts" treeitem should be in the "Files" tree

### Example: a treegrid

* Given the page contains:

  ```html
  <table role="treegrid" aria-label="Files"><tr><td>src</td></tr></table>
  ```

* Then the "Files" treegrid should be visible

## Rule: Items have states

### Example: expanded and collapsed

* Given the page contains:

  ```html
  <ul role="tree" aria-label="Files">
    <li role="treeitem" aria-expanded="true" aria-selected="true">src
      <ul role="group"><li role="treeitem" aria-selected="false">main.ts</li></ul>
    </li>
    <li role="treeitem" aria-expanded="false" aria-selected="false">lib</li>
  </ul>
  ```

* Then the "src" treeitem should be expanded
* And the "lib" treeitem should be collapsed

### Example: selected

* Given the page contains:

  ```html
  <ul role="tree" aria-label="Files">
    <li role="treeitem" aria-expanded="true" aria-selected="true">src
      <ul role="group"><li role="treeitem" aria-selected="false">main.ts</li></ul>
    </li>
    <li role="treeitem" aria-expanded="false" aria-selected="false">lib</li>
  </ul>
  ```

* Then the "src" treeitem should be selected
* And the "lib" treeitem should be unselected
