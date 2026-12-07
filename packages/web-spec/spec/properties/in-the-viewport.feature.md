# Feature: In The Viewport

**In the viewport** means at least part of an element is on the visible part of the page, and **out of the viewport** means none of it is.

- **Words:** `in the viewport`, `out of the viewport`
- **Sources:** [CSS viewport](https://www.w3.org/TR/CSS2/visuren.html#viewport)

## Rule: An element is in or out

### Example: near the top

* Given the page contains:

  ```html
  <button>Go</button>
  ```

* Then the "Go" button should be in the viewport
* And the "Go" button should not be out of the viewport

### Example: far down

* Given the page contains:

  ```html
  <button style="margin-top: 5000px">Go</button>
  ```

* Then the "Go" button should be out of the viewport
* And the "Go" button should not be in the viewport

### Example: after scrolling to it

* Given the page contains:

  ```html
  <button style="margin-top: 5000px">Go</button>
  ```

* When I scroll to the "Go" button
* Then the "Go" button should be in the viewport

`@fails`
### Example: far down fails

* Given the page contains:

  ```html
  <button style="margin-top: 5000px">Go</button>
  ```

* Then the "Go" button should be in the viewport

`@fails`
### Example: near the top fails

* Given the page contains:

  ```html
  <button>Go</button>
  ```

* Then the "Go" button should be out of the viewport
