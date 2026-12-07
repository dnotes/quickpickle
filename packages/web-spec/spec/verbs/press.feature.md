# Feature: Press

To **press** is to press and release keys on the keyboard, by name.

- **Words:** `press`
- **Sources:** [UI Events key values](https://www.w3.org/TR/uievents-key/)

## Rule: Keys are named

### Example: moving between controls

* Given the page contains:

  ```html
  <button>One</button><button>Two</button>
  ```

* When I press Tab
* Then the "One" button should be focused

### Example: several in a row

* Given the page contains:

  ```html
  <button>One</button><button>Two</button>
  ```

* When I press Tab Tab
* Then the "Two" button should be focused

### Example: going backwards

* Given the page contains:

  ```html
  <button>One</button><button>Two</button>
  ```

* When I press Tab Tab Shift+Tab
* Then the "One" button should be focused

### Example: activating a button

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'clicked'">Go</button>
  <p id="log"></p>
  ```

* When I press Tab Enter
* Then I should see "clicked"

### Example: a shortcut, with Control or Cmd as the platform expects

* Given the page contains:

  ```html
  <label>Name <input value="Ann" onselect="log.textContent = 'selected'"></label>
  <p id="log"></p>
  ```

* When I press ControlOrMeta+A in the "Name" textbox
* Then I should see "selected"

## Rule: Keys can be sent to one element

### Example: it gets the focus first

* Given the page contains:

  ```html
  <label>Name <input onkeydown="log.textContent = event.key"></label><p id="log"></p>
  ```

* When I press Enter in the "Name" textbox
* Then I should see "Enter"
* And the "Name" textbox should be focused

`@fails`
### Example: it must exist

* Given the page contains:

  ```html
  <p>Nothing here</p>
  ```

* When I press Enter in the "Name" textbox

## Rule: Keys do what they would for a user

### Example: Escape closes a modal dialog

* Given the page contains:

  ```html
  <dialog id="d" aria-label="Confirm"><button>OK</button></dialog>
  <script>d.showModal()</script>
  ```

* When I press Escape
* Then the "Confirm" dialog should be closed
