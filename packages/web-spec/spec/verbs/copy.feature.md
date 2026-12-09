# Feature: Copy

To **copy**, **cut** or **paste** is to move text through the clipboard, as a user would with the keyboard.

- **Words:** `copy`, `cut`, `paste`
- **DOM events:** `copy`, `cut`, `paste`, `select`, `selectstart`, `selectionchange`
- **Sources:** [Clipboard API](https://www.w3.org/TR/clipboard-apis/)

## Rule: The clipboard can be set and checked

### Example: setting and checking

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* When I copy "Saved text" to the clipboard
* Then the clipboard should be "Saved text"
* And the clipboard should contain "text"
* And the clipboard should not contain "other"

`@fails`
### Example: a wrong value

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* When I copy "Saved text" to the clipboard
* Then the clipboard should be "Other"

## Rule: Text can be copied

### Example: the selection

* Given the page contains:

  ```html
  <label>Name <input value="Ann"></label>
  ```

* When I select all in the "Name" textbox
* And I copy the selection
* Then the clipboard should be "Ann"

### Example: from a field

* Given the page contains:

  ```html
  <label>Name <input value="Ann"></label>
  ```

* When I copy the text from the "Name" textbox
* Then the clipboard should be "Ann"

### Example: in an element

* Given the page contains:

  ```html
  <h1>Hello</h1>
  ```

* When I copy the text in the "Hello" heading
* Then the clipboard should be "Hello"

### Example: the page is told

* Given the page contains:

  ```html
  <label>Name <input value="Ann" oncopy="log.textContent = 'copied'"></label><p id="log"></p>
  ```

* When I select all in the "Name" textbox
* And I copy the selection
* Then I should see "copied"

## Rule: Text can be cut

### Example: it leaves the field

* Given the page contains:

  ```html
  <label>Name <input value="Ann"></label>
  ```

* When I select all in the "Name" textbox
* And I cut the selection
* Then the clipboard should be "Ann"
* And the "Name" textbox should be empty

### Example: the page is told

* Given the page contains:

  ```html
  <label>Name <input value="Ann" oncut="log.textContent = 'cut'"></label><p id="log"></p>
  ```

* When I select all in the "Name" textbox
* And I cut the selection
* Then I should see "cut"

## Rule: Text can be pasted

### Example: into an element

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* When I copy "Ann" to the clipboard
* When I paste the clipboard into the "Name" textbox
* Then the "Name" textbox should be "Ann"

### Example: wherever the focus is

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* When I copy "Ann" to the clipboard
* When I focus the "Name" textbox
* And I paste from the clipboard
* Then the "Name" textbox should be "Ann"

### Example: the page is told

* Given the page contains:

  ```html
  <label>Name <input onpaste="log.textContent = 'pasted'"></label><p id="log"></p>
  ```

* When I copy "Ann" to the clipboard
* When I paste the clipboard into the "Name" textbox
* Then I should see "pasted"

## Rule: Every actor shares one clipboard

### Example: what one actor copies, another can paste

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* Given a browser for Bob
* When Bob copies "Ann" to the clipboard
* Then the clipboard should be "Ann"
* When I paste the clipboard into the "Name" textbox
* Then the "Name" textbox should be "Ann"

## Rule: Everything can be selected

### Example: the page

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* When I select all
* And I copy the selection
* Then the clipboard should contain "Hello"

### Example: in a field, and the page is told

* Given the page contains:

  ```html
  <label>Name <input value="Ann" onselect="log.textContent = 'selected'"></label><p id="log"></p>
  ```

* When I select all in the "Name" textbox
* Then I should see "selected"
