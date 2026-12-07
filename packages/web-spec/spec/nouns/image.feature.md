# Feature: Image

An **image** is a picture on a page. ARIA calls this `img`, and both words work.

- **ARIA role:** `img`
- **Words:** `image`
- **HTML:** `<img>`, `<picture>`, `<source>`
- **Sources:** [WAI-ARIA `img`](https://www.w3.org/TR/wai-aria-1.2/#img)

## Rule: An image is found by its alt text

### Example: image and img mean the same

* Given the page contains:

  ```html
  <img alt="Logo" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" width="20" height="20">
  ```

* Then the "Logo" image should be visible
* And the "Logo" img should be visible

### Example: in a picture

* Given the page contains:

  ```html
  <picture><source srcset="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"><img alt="Logo" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" width="20" height="20"></picture>
  ```

* Then the "Logo" image should be visible

### Example: an element with the role

* Given the page contains:

  ```html
  <div role="img" aria-label="Logo">x</div>
  ```

* Then the "Logo" image should be visible

### Example: an image with empty alt text is decoration

* Given the page contains:

  ```html
  <img alt="" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" width="20" height="20">
  ```

* Then the "src" image should not exist

### Example: its address

* Given the page contains:

  ```html
  <img alt="Logo" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" width="20" height="20">
  ```

* Then the "src" attribute of the "Logo" image should start with "data:image"
