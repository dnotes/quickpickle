# Feature: Dialog

A **dialog** is a window inside a page that asks for a user's attention, as opposed to a browser dialog, which the browser draws.

- **ARIA role:** `dialog`
- **HTML:** `<dialog>`
- **Pattern:** `dialog-modal`
- **Sources:** [WAI-ARIA `dialog`](https://www.w3.org/TR/wai-aria-1.2/#dialog), [HTML `dialog`](https://html.spec.whatwg.org/multipage/interactive-elements.html#the-dialog-element), [Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)

The two kinds are told apart by the grammar: `the "Confirm" dialog` is in the page, and `the browser dialog` isn't.

## Rule: A dialog is found by its label or its text

### Example: a native dialog with a label

* Given the page contains:

  ```html
  <dialog open aria-label="Confirm">Are you sure?</dialog>
  ```

* Then the "Confirm" dialog should be visible

### Example: an element with the dialog role

* Given the page contains:

  ```html
  <div role="dialog" aria-label="Confirm">Are you sure?</div>
  ```

* Then the "Confirm" dialog should be visible

### Example: labelled by its heading

* Given the page contains:

  ```html
  <div role="dialog" aria-labelledby="t"><h2 id="t">Confirm</h2></div>
  ```

* Then the "Confirm" dialog should be visible

### Example: its text, when it has no label

* Given the page contains:

  ```html
  <dialog open>Are you sure?</dialog>
  ```

* Then the "Are you sure" dialog should be visible

## Rule: A dialog is open or closed

### Example: open

* Given the page contains:

  ```html
  <dialog open aria-label="Confirm">Are you sure?</dialog>
  ```

* Then the "Confirm" dialog should be open
* And the "Confirm" dialog should not be closed

### Example: closed, but in the page

* Given the page contains:

  ```html
  <dialog aria-label="Confirm">Are you sure?</dialog>
  ```

* Then the "Confirm" dialog should be closed
* And the "Confirm" dialog should not be open
* And the "Confirm" dialog should be hidden
* And the "Confirm" dialog should exist

### Example: opened by a button, and closed by another

* Given the page contains:

  ```html
  <button onclick="d.showModal()">Delete</button>
  <dialog id="d" aria-label="Confirm"><button onclick="d.close()">Cancel</button></dialog>
  ```

* When I click the "Delete" button
* Then the "Confirm" dialog should be open
* When I click the "Cancel" button
* Then the "Confirm" dialog should be closed

## Rule: A modal dialog blocks the rest of the page

### Example: a native dialog opened with showModal

* Given the page contains:

  ```html
  <dialog id="d" aria-label="Confirm">Are you sure?</dialog>
  <script>d.showModal()</script>
  ```

* Then the "Confirm" dialog should be modal

### Example: an element marked as modal

* Given the page contains:

  ```html
  <div role="dialog" aria-modal="true" aria-label="Confirm">Are you sure?</div>
  ```

* Then the "Confirm" dialog should be modal

### Example: a native dialog opened without showModal is not modal

* Given the page contains:

  ```html
  <dialog open aria-label="Confirm">Are you sure?</dialog>
  ```

* Then the "Confirm" dialog should not be modal

### Example: a non-modal dialog leaves the page usable

* Given the page contains:

  ```html
  <button onclick="document.title = 'clicked'">Behind</button>
  <dialog open aria-label="Confirm" style="margin-top: 100px">Are you sure?</dialog>
  ```

* When I click the "Behind" button
* Then the title should be "clicked"

### Example: focus moves into a modal dialog

* Given the page contains:

  ```html
  <dialog id="d" aria-label="Confirm"><button>OK</button></dialog>
  <script>d.showModal()</script>
  ```

* Then the "OK" button should be focused

## Rule: Things inside a dialog can be picked out

### Example: text in a dialog

* Given the page contains:

  ```html
  <dialog open aria-label="Confirm">Are you sure?</dialog>
  ```

* Then "Are you sure" should be in the "Confirm" dialog

### Example: clicking a button in a dialog

* Given the page contains:

  ```html
  <button onclick="document.title = 'wrong'" style="display: block">OK</button>
  <dialog open aria-label="Confirm" style="margin-top: 100px"><button onclick="document.title = 'right'">OK</button></dialog>
  ```

* When I click the "OK" button in the "Confirm" dialog
* Then the title should be "right"

### Example: looking at a dialog

* Given the page contains:

  ```html
  <button onclick="document.title = 'wrong'" style="display: block">OK</button>
  <dialog open aria-label="Confirm" style="margin-top: 100px"><button onclick="document.title = 'right'">OK</button></dialog>
  ```

* Given I am looking at the "Confirm" dialog
* When I click the "OK" button
* Then the title should be "right"

## Rule: A page's dialog is not a browser dialog

### Example: a page's dialog is open

* Given the page contains:

  ```html
  <dialog open aria-label="Confirm">Are you sure?</dialog>
  ```

* Then the browser dialog should not be open
* And the "Confirm" dialog should be open
