# Feature: Navigation

A **navigation** is a set of links for moving around a site or page.

- **ARIA role:** `navigation`
- **HTML:** `<nav>`
- **Sources:** [WAI-ARIA `navigation`](https://www.w3.org/TR/wai-aria-1.2/#navigation)

## Rule: It is found by its label or its text

### Example: a nav element with a label

* Given the page contains:

  ```html
  <nav aria-label="Site">Hello</nav>
  ```

* Then the "Site" navigation should be visible

### Example: a nav element, by its text

* Given the page contains:

  ```html
  <nav>Hello there</nav>
  ```

* Then the "Hello" navigation should be visible

### Example: an element with the role

* Given the page contains:

  ```html
  <div role="navigation" aria-label="Site">Hello</div>
  ```

* Then the "Site" navigation should be visible

### Example: nothing matches

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* Then the "Site" navigation should not exist

## Rule: Things inside it can be picked out

### Example: text

* Given the page contains:

  ```html
  <nav aria-label="Site">Hello</nav>
  ```

* Then "Hello" should be in the "Site" navigation

### Example: a button

* Given the page contains:

  ```html
  <nav aria-label="Site"><button onclick="document.title = 'clicked'">Go</button></nav>
  ```

* When I click the "Go" button in the "Site" navigation
* Then the title should be "clicked"

### Example: looking at it

* Given the page contains:

  ```html
  <nav aria-label="Site"><h2>Inside</h2></nav>
  <div><h2>Outside</h2></div>
  ```

* Given I am looking at the "Site" navigation
* Then the "Inside" heading should be visible
* And the "Outside" heading should not exist

### Example: something that isn't inside

* Given the page contains:

  ```html
  <nav aria-label="Site">Hello</nav>
  <p>Goodbye</p>
  ```

* Then "Goodbye" should not be in the "Site" navigation
