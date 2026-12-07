# Feature: Current

**Current** means this is the current item in a set, like the nav link for the page you're on.

- **Words:** `current`
- **ARIA state:** `aria-current`
- **Sources:** [WAI-ARIA `aria-current`](https://www.w3.org/TR/wai-aria-1.2/#aria-current)

## Rule: Any value but false counts

### Example: true

* Given the page contains:

  ```html
  <a href="/" aria-current="true">Home</a>
  ```

* Then the "Home" link should be current

### Example: page

* Given the page contains:

  ```html
  <a href="/" aria-current="page">Home</a>
  ```

* Then the "Home" link should be current

### Example: step

* Given the page contains:

  ```html
  <a href="/" aria-current="step">Home</a>
  ```

* Then the "Home" link should be current

### Example: false

* Given the page contains:

  ```html
  <a href="/" aria-current="false">Home</a>
  ```

* Then the "Home" link should not be current

### Example: none

* Given the page contains:

  ```html
  <a href="/">Home</a>
  ```

* Then the "Home" link should not be current

`@fails`
### Example: not current fails

* Given the page contains:

  ```html
  <a href="/">Home</a>
  ```

* Then the "Home" link should be current
