# Feature: Toolbar

A **toolbar** is a group of controls used together, like the formatting buttons above a text editor.

- **ARIA role:** `toolbar`
- **Pattern:** `toolbar`
- **Sources:** [WAI-ARIA `toolbar`](https://www.w3.org/TR/wai-aria-1.2/#toolbar)

## Rule: A toolbar is found by its label

### Example: by its label

* Given the page contains:

  ```html
  <div role="toolbar" aria-label="Format"><button>Bold</button></div>
  ```

* Then the "Format" toolbar should be visible
* And the "Bold" button should be in the "Format" toolbar

### Example: clicking in it

* Given the page contains:

  ```html
  <div role="toolbar" aria-label="Format"><button onclick="document.title = 'bold'">Bold</button></div>
  ```

* When I click the "Bold" button in the "Format" toolbar
* Then the title should be "bold"
