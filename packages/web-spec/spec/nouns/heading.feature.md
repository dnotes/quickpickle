# Feature: Heading

A **heading** is the title of a section of a page.

- **ARIA role:** `heading`
- **HTML:** `<h1>`, `<h2>`, `<h3>`, `<h4>`, `<h5>`, `<h6>`, `<hgroup>`
- **Sources:** [WAI-ARIA `heading`](https://www.w3.org/TR/wai-aria-1.2/#heading), [HTML headings](https://html.spec.whatwg.org/multipage/sections.html#the-h1,-h2,-h3,-h4,-h5,-and-h6-elements)

Checking a heading's level, such as `h2`, is for later.

## Rule: Headings are found by role, whatever their level

### Example: every level

* Given the page contains:

  ```html
  <h1>One</h1><h2>Two</h2><h3>Three</h3><h4>Four</h4><h5>Five</h5><h6>Six</h6>
  ```

* Then the "One" heading should be visible
* And the "Two" heading should be visible
* And the "Three" heading should be visible
* And the "Four" heading should be visible
* And the "Five" heading should be visible
* And the "Six" heading should be visible

### Example: an element with the heading role

* Given the page contains:

  ```html
  <div role="heading" aria-level="2">Title</div>
  ```

* Then the "Title" heading should be visible

### Example: inside an hgroup

* Given the page contains:

  ```html
  <hgroup><h1>Title</h1><p>Subtitle</p></hgroup>
  ```

* Then the "Title" heading should be visible
* And the "Subtitle" heading should not exist

### Example: large text is not a heading

* Given the page contains:

  ```html
  <p style="font-size: 3em; font-weight: bold">Title</p>
  ```

* Then the "Title" heading should not exist
* And "Title" should be on the page

## Rule: A heading is found by its text

### Example: part of its text, in any case

* Given the page contains:

  ```html
  <h1>Welcome to the site</h1>
  ```

* Then the "welcome" heading should be visible

### Example: an exact match wins

* Given the page contains:

  ```html
  <h2>Plans and pricing</h2>
  <h2 class="short">Plans</h2>
  ```

* Then the "Plans" heading should have the "short" class

## Rule: A heading's text can be compared

### Example: the whole text

* Given the page contains:

  ```html
  <h1>Welcome</h1>
  ```

* Then the "Welcome" heading should be "Welcome"

### Example: part of the text

* Given the page contains:

  ```html
  <h1>Welcome to the site</h1>
  ```

* Then the "Welcome" heading should contain "to the"
* And the "Welcome" heading should start with "Welcome"
* And the "Welcome" heading should end with "site"

`@fails`
### Example: "be" means the whole text

* Given the page contains:

  ```html
  <h1>Welcome to the site</h1>
  ```

* Then the "Welcome" heading should be "Welcome"

## Rule: Headings can be counted and picked by position

### Example: counting

* Given the page contains:

  ```html
  <h2>Section one</h2><h2>Section two</h2><h2>Other</h2>
  ```

* Then 2 "Section" headings should exist

### Example: the first and last

* Given the page contains:

  ```html
  <h2>Section one</h2><h2>Section two</h2>
  ```

* Then the first "Section" heading should contain "one"
* And the last "Section" heading should contain "two"

### Example: by number

* Given the page contains:

  ```html
  <h2>Section one</h2><h2>Section two</h2>
  ```

* Then the 2nd "Section" heading should contain "two"

`@fails`
### Example: the position counts when comparing

* Given the page contains:

  ```html
  <h2>Section one</h2><h2>Section two</h2>
  ```

* Then the 2nd "Section" heading should contain "one"

## Rule: A heading can be looked for in part of the page

### Example: in a region

* Given the page contains:

  ```html
  <section aria-label="Intro"><h2>Welcome</h2></section>
  <section aria-label="Outro"><h2>Goodbye</h2></section>
  ```

* Then the "Welcome" heading should be in the "Intro" region
* And the "Welcome" heading should not be in the "Outro" region

### Example: looking at a region

* Given the page contains:

  ```html
  <section aria-label="Intro"><h2>Welcome</h2></section>
  <section aria-label="Outro"><h2>Goodbye</h2></section>
  ```

* Given I am looking at the "Outro" region
* Then the "Goodbye" heading should be visible
* And the "Welcome" heading should not exist
