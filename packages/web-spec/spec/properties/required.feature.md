# Feature: Required

**Required** means a field must be filled in before a form can be submitted, and **optional** means it needn't be.

- **Words:** `required`, `optional`
- **ARIA property:** `aria-required`
- **Sources:** [WAI-ARIA `aria-required`](https://www.w3.org/TR/wai-aria-1.2/#aria-required), [HTML `required`](https://html.spec.whatwg.org/multipage/input.html#the-required-attribute)

## Rule: A field says whether it is required

### Example: the required attribute

* Given the page contains:

  ```html
  <label>Name <input required></label>
  ```

* Then the "Name" textbox should be required
* And the "Name" textbox should not be optional

### Example: aria-required

* Given the page contains:

  ```html
  <label>Name <input aria-required="true"></label>
  ```

* Then the "Name" textbox should be required

### Example: neither

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* Then the "Name" textbox should be optional
* And the "Name" textbox should not be required

### Example: aria-required="false"

* Given the page contains:

  ```html
  <label>Name <input aria-required="false"></label>
  ```

* Then the "Name" textbox should be optional

### Example: a dropdown

* Given the page contains:

  ```html
  <label for="c">Color</label><select id="c" required><option>Red</option></select>
  ```

* Then the "Color" combobox should be required

`@fails`
### Example: an optional field is not required

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* Then the "Name" textbox should be required

`@fails`
### Example: a required field is not optional

* Given the page contains:

  ```html
  <label>Name <input required></label>
  ```

* Then the "Name" textbox should be optional
