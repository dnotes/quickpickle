# Feature: Article

An **article** is a self-contained piece of a page, like a blog post or a comment.

- **ARIA role:** `article`
- **HTML:** `<article>`
- **Sources:** [WAI-ARIA `article`](https://www.w3.org/TR/wai-aria-1.2/#article)

## Rule: It is found by its label or its text

### Example: a article element with a label

* Given the page contains:

  ```html
  <article aria-label="Site">Hello</article>
  ```

* Then the "Site" article should be visible

### Example: a article element, by its text

* Given the page contains:

  ```html
  <article>Hello there</article>
  ```

* Then the "Hello" article should be visible

### Example: an element with the role

* Given the page contains:

  ```html
  <div role="article" aria-label="Site">Hello</div>
  ```

* Then the "Site" article should be visible

### Example: nothing matches

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* Then the "Site" article should not exist

## Rule: Things inside it can be picked out

### Example: text

* Given the page contains:

  ```html
  <article aria-label="Site">Hello</article>
  ```

* Then "Hello" should be in the "Site" article

### Example: a button

* Given the page contains:

  ```html
  <article aria-label="Site"><button onclick="document.title = 'clicked'">Go</button></article>
  ```

* When I click the "Go" button in the "Site" article
* Then the title should be "clicked"

### Example: looking at it

* Given the page contains:

  ```html
  <article aria-label="Site"><h2>Inside</h2></article>
  <div><h2>Outside</h2></div>
  ```

* Given I am looking at the "Site" article
* Then the "Inside" heading should be visible
* And the "Outside" heading should not exist

### Example: something that isn't inside

* Given the page contains:

  ```html
  <article aria-label="Site">Hello</article>
  <p>Goodbye</p>
  ```

* Then "Goodbye" should not be in the "Site" article
