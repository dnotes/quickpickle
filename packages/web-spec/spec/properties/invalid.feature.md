# Feature: Invalid

**Invalid** means a field's current value fails validation, and **valid** means it passes.

- **Words:** `invalid`, `valid`
- **ARIA properties:** `aria-invalid`, `aria-errormessage`
- **DOM events:** `invalid`
- **Sources:** [WAI-ARIA `aria-invalid`](https://www.w3.org/TR/wai-aria-1.2/#aria-invalid), [HTML validation](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#constraints)

## Rule: Browsers validate some fields by themselves

### Example: required and empty

* Given the page contains:

  ```html
  <label>Name <input required></label>
  ```

* Then the "Name" textbox should be invalid

### Example: required with a value

* Given the page contains:

  ```html
  <label>Name <input required value="Ann"></label>
  ```

* Then the "Name" textbox should be valid

### Example: the wrong format

* Given the page contains:

  ```html
  <label>Email <input type="email" value="no"></label>
  ```

* Then the "Email" textbox should be invalid

### Example: the right format

* Given the page contains:

  ```html
  <label>Email <input type="email" value="a@b.c"></label>
  ```

* Then the "Email" textbox should be valid

### Example: too long a pattern

* Given the page contains:

  ```html
  <label>Code <input pattern="[0-9]+" value="abc"></label>
  ```

* Then the "Code" textbox should be invalid

### Example: it changes as a value is entered

* Given the page contains:

  ```html
  <label>Name <input required></label>
  ```

* When I enter "Ann" in the "Name" textbox
* Then the "Name" textbox should be valid

### Example: the page is told when a form is submitted

* Given the page contains:

  ```html
  <form onsubmit="event.preventDefault()"><label>Name <input required oninvalid="log.textContent = 'invalid'"></label><button>Go</button></form>
  <p id="log"></p>
  ```

* When I click the "Go" button
* Then I should see "invalid"

## Rule: Pages can mark fields invalid themselves

### Example: aria-invalid

* Given the page contains:

  ```html
  <label>Name <input aria-invalid="true"></label>
  ```

* Then the "Name" textbox should be invalid

### Example: aria-invalid="false"

* Given the page contains:

  ```html
  <label>Name <input aria-invalid="false"></label>
  ```

* Then the "Name" textbox should be valid

### Example: its error message is an attribute

* Given the page contains:

  ```html
  <label>Name <input aria-invalid="true" aria-errormessage="e"></label>
  <p id="e">Too short</p>
  ```

* Then the "aria-errormessage" attribute of the "Name" textbox should be "e"
* And I should see "Too short"

## Rule: Each fails the opposite check

`@fails`
### Example: valid is not invalid

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* Then the "Name" textbox should be invalid

`@fails`
### Example: invalid is not valid

* Given the page contains:

  ```html
  <label>Name <input required></label>
  ```

* Then the "Name" textbox should be valid
