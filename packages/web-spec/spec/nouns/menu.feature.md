# Feature: Menu

A **menu** is a list of commands that opens from a button. A **menubar** is one that stays on screen. Each entry is a **menuitem**.

- **ARIA roles:** `menu`, `menubar`, `menuitem`, `menuitemcheckbox`, `menuitemradio`
- **Patterns:** `menu-button`, `menubar`
- **Sources:** [WAI-ARIA `menu`](https://www.w3.org/TR/wai-aria-1.2/#menu)

## Rule: Menus are found by their label

### Example: a menu

* Given the page contains:

  ```html
  <div role="menu" aria-label="File"><div role="menuitem" tabindex="0">Open</div></div>
  ```

* Then the "File" menu should be visible
* And the "Open" menuitem should be in the "File" menu

### Example: a menubar

* Given the page contains:

  ```html
  <div role="menubar" aria-label="Main"><div role="menuitem" tabindex="0">File</div></div>
  ```

* Then the "Main" menubar should be visible

## Rule: Items can be used

### Example: clicking an item

* Given the page contains:

  ```html
  <div role="menu" aria-label="File"><div role="menuitem" tabindex="0" onclick="document.title = 'opened'">Open</div></div>
  ```

* When I click the "Open" menuitem
* Then the title should be "opened"

### Example: an item that can be checked

* Given the page contains:

  ```html
  <div role="menu" aria-label="View"><div role="menuitemcheckbox" aria-checked="true" tabindex="0">Grid</div></div>
  ```

* Then the "Grid" menuitemcheckbox should be checked

### Example: a choice in a menu

* Given the page contains:

  ```html
  <div role="menu" aria-label="View"><div role="menuitemradio" aria-checked="false" tabindex="0">List</div></div>
  ```

* Then the "List" menuitemradio should be unchecked

## Rule: A menu button opens one

### Example: opening

* Given the page contains:

  ```html
  <button aria-haspopup="menu" aria-expanded="false" onclick="this.setAttribute('aria-expanded', 'true'); m.hidden = false">File</button>
  <div id="m" role="menu" aria-label="Commands" hidden><div role="menuitem" tabindex="0">Open</div></div>
  ```

* Then the "Open" menuitem should be hidden
* When I click the "File" button
* Then the "File" button should be expanded
* And the "Open" menuitem should be visible
