# Feature: Readonly

**Readonly** means a field can be seen and focused, but not changed. **Editable** means it can be changed.

- **Words:** `readonly`, `editable`
- **ARIA property:** `aria-readonly`
- **Sources:** [WAI-ARIA `aria-readonly`](https://www.w3.org/TR/wai-aria-1.2/#aria-readonly), [HTML `readonly`](https://html.spec.whatwg.org/multipage/input.html#the-readonly-attribute)

## Rule: A field can be read-only

### Example: the readonly attribute

* Given the page contains:

  ```html
  <label>Name <input readonly></label>
  ```

* Then the "Name" textbox should be readonly
* And the "Name" textbox should not be editable

### Example: aria-readonly

* Given the page contains:

  ```html
  <div role="textbox" aria-label="Name" aria-readonly="true" contenteditable="true">x</div>
  ```

* Then the "Name" textbox should be readonly

### Example: neither

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* Then the "Name" textbox should be editable
* And the "Name" textbox should not be readonly

### Example: an editable field can be changed

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* When I enter "Ann" in the "Name" textbox
* Then the "Name" textbox should be "Ann"

### Example: it can still take focus

* Given the page contains:

  ```html
  <label>Name <input readonly></label>
  ```

* When I focus the "Name" textbox
* Then the "Name" textbox should be focused

`@fails`
### Example: it can't be changed

* Given the page contains:

  ```html
  <label>Name <input readonly></label>
  ```

* When I enter "Ann" in the "Name" textbox

`@fails`
### Example: editable fails on read-only

* Given the page contains:

  ```html
  <label>Name <input readonly></label>
  ```

* Then the "Name" textbox should be editable

`@fails`
### Example: readonly fails on editable

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* Then the "Name" textbox should be readonly
