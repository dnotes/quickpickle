# Feature: Banner

A **banner** is the header across the top of a page, usually with the logo and main links.

- **ARIA role:** `banner`
- **HTML:** `<header>`
- **Sources:** [WAI-ARIA `banner`](https://www.w3.org/TR/wai-aria-1.2/#banner)

## Rule: It is found by its label or its text

### Example: a header element with a label

* Given the page contains:

  ```html
  <header aria-label="Site">Hello</header>
  ```

* Then the "Site" banner should be visible

### Example: a header element, by its text

* Given the page contains:

  ```html
  <header>Hello there</header>
  ```

* Then the "Hello" banner should be visible

### Example: an element with the role

* Given the page contains:

  ```html
  <div role="banner" aria-label="Site">Hello</div>
  ```

* Then the "Site" banner should be visible

### Example: nothing matches

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* Then the "Site" banner should not exist

## Rule: Things inside it can be picked out

### Example: text

* Given the page contains:

  ```html
  <header aria-label="Site">Hello</header>
  ```

* Then "Hello" should be in the "Site" banner

### Example: a button

* Given the page contains:

  ```html
  <header aria-label="Site"><button onclick="document.title = 'clicked'">Go</button></header>
  ```

* When I click the "Go" button in the "Site" banner
* Then the title should be "clicked"

### Example: looking at it

* Given the page contains:

  ```html
  <header aria-label="Site"><h2>Inside</h2></header>
  <div><h2>Outside</h2></div>
  ```

* Given I am looking at the "Site" banner
* Then the "Inside" heading should be visible
* And the "Outside" heading should not exist

### Example: something that isn't inside

* Given the page contains:

  ```html
  <header aria-label="Site">Hello</header>
  <p>Goodbye</p>
  ```

* Then "Goodbye" should not be in the "Site" banner

## Rule: A header inside an article is not a banner

### Example: inside an article

* Given the page contains:

  ```html
  <article><header>Hello</header></article>
  ```

* Then the "Hello" banner should not exist
