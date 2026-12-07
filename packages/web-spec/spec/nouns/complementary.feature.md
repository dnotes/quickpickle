# Feature: Complementary

**Complementary** content supports the main content but stands alone, like a sidebar.

- **ARIA role:** `complementary`
- **HTML:** `<aside>`
- **Sources:** [WAI-ARIA `complementary`](https://www.w3.org/TR/wai-aria-1.2/#complementary)

## Rule: It is found by its label or its text

### Example: a aside element with a label

* Given the page contains:

  ```html
  <aside aria-label="Site">Hello</aside>
  ```

* Then the "Site" complementary should be visible

### Example: a aside element, by its text

* Given the page contains:

  ```html
  <aside>Hello there</aside>
  ```

* Then the "Hello" complementary should be visible

### Example: an element with the role

* Given the page contains:

  ```html
  <div role="complementary" aria-label="Site">Hello</div>
  ```

* Then the "Site" complementary should be visible

### Example: nothing matches

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* Then the "Site" complementary should not exist

## Rule: Things inside it can be picked out

### Example: text

* Given the page contains:

  ```html
  <aside aria-label="Site">Hello</aside>
  ```

* Then "Hello" should be in the "Site" complementary

### Example: a button

* Given the page contains:

  ```html
  <aside aria-label="Site"><button onclick="document.title = 'clicked'">Go</button></aside>
  ```

* When I click the "Go" button in the "Site" complementary
* Then the title should be "clicked"

### Example: looking at it

* Given the page contains:

  ```html
  <aside aria-label="Site"><h2>Inside</h2></aside>
  <div><h2>Outside</h2></div>
  ```

* Given I am looking at the "Site" complementary
* Then the "Inside" heading should be visible
* And the "Outside" heading should not exist

### Example: something that isn't inside

* Given the page contains:

  ```html
  <aside aria-label="Site">Hello</aside>
  <p>Goodbye</p>
  ```

* Then "Goodbye" should not be in the "Site" complementary
