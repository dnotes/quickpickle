# Feature: Contentinfo

**Contentinfo** is the footer across the bottom of a page, with things like copyright and contact details.

- **ARIA role:** `contentinfo`
- **HTML:** `<footer>`
- **Sources:** [WAI-ARIA `contentinfo`](https://www.w3.org/TR/wai-aria-1.2/#contentinfo)

## Rule: It is found by its label or its text

### Example: a footer element with a label

* Given the page contains:

  ```html
  <footer aria-label="Site">Hello</footer>
  ```

* Then the "Site" contentinfo should be visible

### Example: a footer element, by its text

* Given the page contains:

  ```html
  <footer>Hello there</footer>
  ```

* Then the "Hello" contentinfo should be visible

### Example: an element with the role

* Given the page contains:

  ```html
  <div role="contentinfo" aria-label="Site">Hello</div>
  ```

* Then the "Site" contentinfo should be visible

### Example: nothing matches

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* Then the "Site" contentinfo should not exist

## Rule: Things inside it can be picked out

### Example: text

* Given the page contains:

  ```html
  <footer aria-label="Site">Hello</footer>
  ```

* Then "Hello" should be in the "Site" contentinfo

### Example: a button

* Given the page contains:

  ```html
  <footer aria-label="Site"><button onclick="document.title = 'clicked'">Go</button></footer>
  ```

* When I click the "Go" button in the "Site" contentinfo
* Then the title should be "clicked"

### Example: looking at it

* Given the page contains:

  ```html
  <footer aria-label="Site"><h2>Inside</h2></footer>
  <div><h2>Outside</h2></div>
  ```

* Given I am looking at the "Site" contentinfo
* Then the "Inside" heading should be visible
* And the "Outside" heading should not exist

### Example: something that isn't inside

* Given the page contains:

  ```html
  <footer aria-label="Site">Hello</footer>
  <p>Goodbye</p>
  ```

* Then "Goodbye" should not be in the "Site" contentinfo

## Rule: A footer inside an article is not contentinfo

### Example: inside an article

* Given the page contains:

  ```html
  <article><footer>Hello</footer></article>
  ```

* Then the "Hello" contentinfo should not exist
