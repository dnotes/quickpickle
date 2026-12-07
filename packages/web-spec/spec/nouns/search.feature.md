# Feature: Search

A **search** landmark holds a site's search controls. See Textbox for the `searchbox` itself.

- **ARIA role:** `search`
- **HTML:** `<search>`
- **Sources:** [WAI-ARIA `search`](https://www.w3.org/TR/wai-aria-1.2/#search)

## Rule: It is found by its label or its text

### Example: a search element with a label

* Given the page contains:

  ```html
  <search aria-label="Site">Hello</search>
  ```

* Then the "Site" search should be visible

### Example: a search element, by its text

* Given the page contains:

  ```html
  <search>Hello there</search>
  ```

* Then the "Hello" search should be visible

### Example: an element with the role

* Given the page contains:

  ```html
  <div role="search" aria-label="Site">Hello</div>
  ```

* Then the "Site" search should be visible

### Example: nothing matches

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* Then the "Site" search should not exist

## Rule: Things inside it can be picked out

### Example: text

* Given the page contains:

  ```html
  <search aria-label="Site">Hello</search>
  ```

* Then "Hello" should be in the "Site" search

### Example: a button

* Given the page contains:

  ```html
  <search aria-label="Site"><button onclick="document.title = 'clicked'">Go</button></search>
  ```

* When I click the "Go" button in the "Site" search
* Then the title should be "clicked"

### Example: looking at it

* Given the page contains:

  ```html
  <search aria-label="Site"><h2>Inside</h2></search>
  <div><h2>Outside</h2></div>
  ```

* Given I am looking at the "Site" search
* Then the "Inside" heading should be visible
* And the "Outside" heading should not exist

### Example: something that isn't inside

* Given the page contains:

  ```html
  <search aria-label="Site">Hello</search>
  <p>Goodbye</p>
  ```

* Then "Goodbye" should not be in the "Site" search
