# Feature: Figure

A **figure** is an image, diagram or similar, usually with a caption.

- **ARIA role:** `figure`
- **HTML:** `<figure>`, `<figcaption>`
- **Sources:** [WAI-ARIA `figure`](https://www.w3.org/TR/wai-aria-1.2/#figure)

## Rule: A figure is found by its caption

### Example: a caption

* Given the page contains:

  ```html
  <figure><figcaption>A chart</figcaption></figure>
  ```

* Then the "A chart" figure should be visible

### Example: a label

* Given the page contains:

  ```html
  <figure aria-label="Chart">x</figure>
  ```

* Then the "Chart" figure should be visible

### Example: an image inside

* Given the page contains:

  ```html
  <figure aria-label="Chart"><img alt="Bars" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" width="20" height="20"></figure>
  ```

* Then the "Bars" image should be in the "Chart" figure
