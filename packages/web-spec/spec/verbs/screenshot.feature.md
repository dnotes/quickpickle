# Feature: Screenshot

To **take a screenshot** is to save a picture of the page or an element. Comparing one with an earlier one finds visual changes. Where screenshots are saved is up to the library.

- **Words:** `take`
- **Sources:** none: this is defined by the spec

## Rule: A screenshot can be taken

### Example: of the page

* Given the page contains:

  ```html
  <h1>Hello</h1>
  ```

* When I take a screenshot
* Then "Hello" should be on the page

### Example: named

* Given the page contains:

  ```html
  <h1>Hello</h1>
  ```

* When I take a "web-spec-named" screenshot
* Then "Hello" should be on the page

### Example: of an element

* Given the page contains:

  ```html
  <h1>Hello</h1>
  ```

* When I take a screenshot of the "Hello" heading
* Then "Hello" should be on the page

### Example: of an element, named

* Given the page contains:

  ```html
  <h1>Hello</h1>
  ```

* When I take a "web-spec-element" screenshot of the "Hello" heading
* Then "Hello" should be on the page

`@fails`
### Example: of something that doesn't exist

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* When I take a screenshot of the "Hello" heading

## Rule: A screenshot can be compared

### Example: the same page matches

* Given the page contains:

  ```html
  <h1 style="font: 20px monospace">Same</h1>
  ```

* When I take a "web-spec-compare" screenshot
* Then the "web-spec-compare" screenshot should match

`@fails`
### Example: a changed page doesn't match

* Given the page contains:

  ```html
  <h1 id="h" style="font: 20px monospace">Same</h1>
  ```

* When I take a "web-spec-different" screenshot
* And I click "Same"
* And I press Tab
* Then the "web-spec-other-size" screenshot should match

### Example: an element matches

* Given the page contains:

  ```html
  <h1 style="font: 20px monospace">Same</h1>
  ```

* When I take a "web-spec-part" screenshot of the "Same" heading
* Then the "web-spec-part" screenshot of the "Same" heading should match
