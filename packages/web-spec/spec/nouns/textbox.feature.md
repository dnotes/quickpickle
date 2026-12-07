# Feature: Textbox

A **textbox** is a field a user can type free text into.

- **ARIA roles:** `textbox`, `searchbox`
- **HTML:** `<textarea>`, `<input>`
- **Sources:** [WAI-ARIA `textbox`](https://www.w3.org/TR/wai-aria-1.2/#textbox), [WAI-ARIA `searchbox`](https://www.w3.org/TR/wai-aria-1.2/#searchbox), [HTML `input`](https://html.spec.whatwg.org/multipage/input.html)

A `type="search"` field is a `searchbox`, and a `type="number"` field is a `spinbutton`, not a `textbox`. The word `input` finds any of them.

## Rule: Text-like fields are textboxes

### Example: a text input

* Given the page contains:

  ```html
  <label>Name <input type="text"></label>
  ```

* Then the "Name" textbox should be visible

### Example: an input with no type

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* Then the "Name" textbox should be visible

### Example: an email input

* Given the page contains:

  ```html
  <label>Email <input type="email"></label>
  ```

* Then the "Email" textbox should be visible

### Example: a textarea

* Given the page contains:

  ```html
  <label>Bio <textarea></textarea></label>
  ```

* Then the "Bio" textbox should be visible

### Example: an editable element with the textbox role

* Given the page contains:

  ```html
  <div role="textbox" contenteditable="true" aria-label="Bio"></div>
  ```

* Then the "Bio" textbox should be visible

### Example: a search input is a searchbox, not a textbox

* Given the page contains:

  ```html
  <label>Find <input type="search"></label>
  ```

* Then the "Find" searchbox should be visible
* And the "Find" textbox should not exist

### Example: a number input is a spinbutton, not a textbox

* Given the page contains:

  ```html
  <label>Quantity <input type="number"></label>
  ```

* Then the "Quantity" spinbutton should be visible
* And the "Quantity" textbox should not exist

### Example: input finds any of them

* Given the page contains:

  ```html
  <label>Name <input></label>
  <label>Find <input type="search"></label>
  <label>Quantity <input type="number"></label>
  ```

* Then the "Name" input should be visible
* And the "Find" input should be visible
* And the "Quantity" input should be visible

## Rule: A textbox is found by its label

### Example: a label around it

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* Then the "Name" textbox should exist

### Example: a label pointing to it

* Given the page contains:

  ```html
  <label for="n">Name</label>
  <input id="n">
  ```

* Then the "Name" textbox should exist

### Example: an aria-label

* Given the page contains:

  ```html
  <input aria-label="Name">
  ```

* Then the "Name" textbox should exist

### Example: a placeholder, when it has no label

* Given the page contains:

  ```html
  <input placeholder="Name">
  ```

* Then the "Name" textbox should exist

## Rule: A textbox's value can be compared

### Example: the whole value

* Given the page contains:

  ```html
  <input aria-label="Name" value="Ann Lee">
  ```

* Then the "Name" textbox should be "Ann Lee"

### Example: part of the value

* Given the page contains:

  ```html
  <input aria-label="Name" value="Ann Lee">
  ```

* Then the "Name" textbox should contain "nn L"
* And the "Name" textbox should start with "Ann"
* And the "Name" textbox should end with "Lee"

### Example: a value that arrives late

* Given the page contains:

  ```html
  <input aria-label="Name" id="n">
  <script>setTimeout(() => n.value = 'Ann Lee', 200)</script>
  ```

* Then the "Name" textbox should be "Ann Lee"
* And the "Name" textbox should contain "Ann"

`@fails`
### Example: a different value

* Given the page contains:

  ```html
  <input aria-label="Name" value="Bob">
  ```

* Then the "Name" textbox should be "Ann Lee"

`@fails`
### Example: "be" means the whole value

* Given the page contains:

  ```html
  <input aria-label="Name" value="Ann Lee Jones">
  ```

* Then the "Name" textbox should be "Ann Lee"

## Rule: A placeholder is not a value

### Example: an empty field with a placeholder

* Given the page contains:

  ```html
  <input aria-label="Name" placeholder="Your name">
  ```

* Then the "Name" textbox should be empty
* And the "Name" textbox should not contain "Your name"

### Example: a field with a value is not empty

* Given the page contains:

  ```html
  <input aria-label="Name" value="Ann">
  ```

* Then the "Name" textbox should not be empty

## Rule: A textbox can be read-only, required or invalid

### Example: read-only

* Given the page contains:

  ```html
  <input aria-label="Name" readonly>
  ```

* Then the "Name" textbox should be readonly
* And the "Name" textbox should not be editable

### Example: editable

* Given the page contains:

  ```html
  <input aria-label="Name">
  ```

* Then the "Name" textbox should be editable
* And the "Name" textbox should not be readonly

### Example: required, and invalid until it has a value

* Given the page contains:

  ```html
  <input aria-label="Name" required>
  ```

* Then the "Name" textbox should be required
* And the "Name" textbox should be invalid

### Example: optional, and valid

* Given the page contains:

  ```html
  <input aria-label="Name">
  ```

* Then the "Name" textbox should be optional
* And the "Name" textbox should be valid

### Example: a value that breaks its type

* Given the page contains:

  ```html
  <input aria-label="Email" type="email" value="not an address">
  ```

* Then the "Email" textbox should be invalid

### Example: marked invalid with ARIA

* Given the page contains:

  ```html
  <input aria-label="Name" aria-invalid="true">
  ```

* Then the "Name" textbox should be invalid
