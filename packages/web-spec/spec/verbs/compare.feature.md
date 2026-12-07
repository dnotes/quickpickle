# Feature: Compare

Comparing checks an element's value or text: `be` means all of it, and `contain`, `start with` and `end with` mean part of it. Form controls compare their value, and everything else its text.

- **Words:** `be`, `contain`, `start with`, `end with`
- **Sources:** none: this is defined by the spec

## Rule: Each word checks a different part

### Example: be

* Given the page contains:

  ```html
  <h1>Hello there</h1>
  ```

* Then the "Hello" heading should be "Hello there"

### Example: contain

* Given the page contains:

  ```html
  <h1>Hello there</h1>
  ```

* Then the "Hello" heading should contain "lo th"

### Example: start with

* Given the page contains:

  ```html
  <h1>Hello there</h1>
  ```

* Then the "Hello" heading should start with "Hello"

### Example: end with

* Given the page contains:

  ```html
  <h1>Hello there</h1>
  ```

* Then the "Hello" heading should end with "there"

### Example: negatives

* Given the page contains:

  ```html
  <h1>Hello there</h1>
  ```

* Then the "Hello" heading should not be "Hello"
* And the "Hello" heading should not contain "bye"
* And the "Hello" heading should not start with "there"
* And the "Hello" heading should not end with "Hello"

## Rule: Form controls use their value

### Example: a field

* Given the page contains:

  ```html
  <label>Name <input value="Ann Lee"></label>
  ```

* Then the "Name" textbox should be "Ann Lee"
* And the "Name" textbox should start with "Ann"

### Example: a dropdown

* Given the page contains:

  ```html
  <label for="c">Color</label><select id="c"><option>Red</option></select>
  ```

* Then the "Color" combobox should be "Red"

## Rule: It fails when it doesn't match

`@fails`
### Example: be

* Given the page contains:

  ```html
  <h1>Hello there</h1>
  ```

* Then the "Hello" heading should be "Hello"

`@fails`
### Example: contain

* Given the page contains:

  ```html
  <h1>Hello there</h1>
  ```

* Then the "Hello" heading should contain "bye"

`@fails`
### Example: start with

* Given the page contains:

  ```html
  <h1>Hello there</h1>
  ```

* Then the "Hello" heading should start with "there"

`@fails`
### Example: end with

* Given the page contains:

  ```html
  <h1>Hello there</h1>
  ```

* Then the "Hello" heading should end with "Hello"

`@fails`
### Example: no such element

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* Then the "Hello" heading should not contain "bye"
