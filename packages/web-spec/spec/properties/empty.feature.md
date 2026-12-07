# Feature: Empty

**Empty** means a field has no value, or an element has no content.

- **Words:** `empty`
- **Sources:** none: this is defined by the spec

## Rule: Fields and elements can be empty

### Example: a field

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* Then the "Name" textbox should be empty

### Example: a field with a value

* Given the page contains:

  ```html
  <label>Name <input value="Ann"></label>
  ```

* Then the "Name" textbox should not be empty

### Example: an element

* Given the page contains:

  ```html
  <div role="region" aria-label="Box"></div>
  ```

* Then the "Box" region should be empty

### Example: an element with content

* Given the page contains:

  ```html
  <div role="region" aria-label="Box">Hello</div>
  ```

* Then the "Box" region should not be empty

`@fails`
### Example: a value is not empty

* Given the page contains:

  ```html
  <label>Name <input value="Ann"></label>
  ```

* Then the "Name" textbox should be empty
