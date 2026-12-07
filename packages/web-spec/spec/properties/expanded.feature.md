# Feature: Expanded

**Expanded** means a control is showing the content it controls, and **collapsed** means it isn't.

- **Words:** `expanded`, `collapsed`
- **ARIA state:** `aria-expanded`
- **Sources:** [WAI-ARIA `aria-expanded`](https://www.w3.org/TR/wai-aria-1.2/#aria-expanded)

## Rule: A control says which it is

### Example: expanded

* Given the page contains:

  ```html
  <button aria-expanded="true">More</button>
  ```

* Then the "More" button should be expanded
* And the "More" button should not be collapsed

### Example: collapsed

* Given the page contains:

  ```html
  <button aria-expanded="false">More</button>
  ```

* Then the "More" button should be collapsed
* And the "More" button should not be expanded

### Example: clicking

* Given the page contains:

  ```html
  <button aria-expanded="false" onclick="this.setAttribute('aria-expanded', 'true')">More</button>
  ```

* When I click the "More" button
* Then the "More" button should be expanded

### Example: a button that doesn't expand is neither

* Given the page contains:

  ```html
  <button>More</button>
  ```

* Then the "More" button should not be expanded
* And the "More" button should not be collapsed

`@fails`
### Example: collapsed fails

* Given the page contains:

  ```html
  <button aria-expanded="false">More</button>
  ```

* Then the "More" button should be expanded
