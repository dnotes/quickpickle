# Feature: Main

The **main** landmark holds a page's main content.

- **ARIA role:** `main`
- **HTML:** `<main>`
- **Sources:** [WAI-ARIA `main`](https://www.w3.org/TR/wai-aria-1.2/#main)

## Rule: It is found by its label or its text

### Example: a main element with a label

* Given the page contains:

  ```html
  <main aria-label="Site">Hello</main>
  ```

* Then the "Site" main should be visible

### Example: a main element, by its text

* Given the page contains:

  ```html
  <main>Hello there</main>
  ```

* Then the "Hello" main should be visible

### Example: an element with the role

* Given the page contains:

  ```html
  <div role="main" aria-label="Site">Hello</div>
  ```

* Then the "Site" main should be visible

### Example: nothing matches

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* Then the "Site" main should not exist

## Rule: Things inside it can be picked out

### Example: text

* Given the page contains:

  ```html
  <main aria-label="Site">Hello</main>
  ```

* Then "Hello" should be in the "Site" main

### Example: a button

* Given the page contains:

  ```html
  <main aria-label="Site"><button onclick="document.title = 'clicked'">Go</button></main>
  ```

* When I click the "Go" button in the "Site" main
* Then the title should be "clicked"

### Example: looking at it

* Given the page contains:

  ```html
  <main aria-label="Site"><h2>Inside</h2></main>
  <div><h2>Outside</h2></div>
  ```

* Given I am looking at the "Site" main
* Then the "Inside" heading should be visible
* And the "Outside" heading should not exist

### Example: something that isn't inside

* Given the page contains:

  ```html
  <main aria-label="Site">Hello</main>
  <p>Goodbye</p>
  ```

* Then "Goodbye" should not be in the "Site" main
