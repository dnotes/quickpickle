# Feature: Look

`I am looking at` an element limits the steps that follow to what's inside it, until `I am looking at the full page`.

- **Words:** `am`
- **Sources:** none: this is defined by the spec

## Rule: Steps only see what's inside

### Example: elements

* Given the page contains:

  ```html
  <section aria-label="One"><button>Go</button><h2>First</h2></section>
  <section aria-label="Two"><button>Stop</button><h2>Second</h2></section>
  ```

* Given I am looking at the "One" region
* Then the "Go" button should be visible
* And the "Stop" button should not exist

### Example: text

* Given the page contains:

  ```html
  <section aria-label="One"><button>Go</button><h2>First</h2></section>
  <section aria-label="Two"><button>Stop</button><h2>Second</h2></section>
  ```

* Given I am looking at the "Two" region
* Then I should see "Second"
* And I should not see "First"

### Example: actions

* Given the page contains:

  ```html
  <section aria-label="One"><button onclick="document.title = 'one'">Go</button></section>
  <section aria-label="Two"><button onclick="document.title = 'two'">Go</button></section>
  ```

* Given I am looking at the "Two" region
* When I click the "Go" button
* Then the title should be "two"

### Example: by position

* Given the page contains:

  ```html
  <ul><li>Item <button onclick="document.title = 'first'">Go</button></li><li>Item <button onclick="document.title = 'second'">Go</button></li></ul>
  ```

* Given I am looking at the 2nd "Item" listitem
* When I click the "Go" button
* Then the title should be "second"

## Rule: It can be undone

### Example: the full page

* Given the page contains:

  ```html
  <section aria-label="One"><button>Go</button><h2>First</h2></section>
  <section aria-label="Two"><button>Stop</button><h2>Second</h2></section>
  ```

* Given I am looking at the "One" region
* And I am looking at the full page
* Then the "Stop" button should be visible

### Example: looking somewhere else

* Given the page contains:

  ```html
  <section aria-label="One"><button>Go</button><h2>First</h2></section>
  <section aria-label="Two"><button>Stop</button><h2>Second</h2></section>
  ```

* Given I am looking at the "One" region
* And I am looking at the full page
* And I am looking at the "Two" region
* Then the "Stop" button should be visible
* And the "Go" button should not exist

## Rule: It fails when it can't be done

`@fails`
### Example: no such region

* Given the page contains:

  ```html
  <section aria-label="One"><button>Go</button><h2>First</h2></section>
  <section aria-label="Two"><button>Stop</button><h2>Second</h2></section>
  ```

* Given I am looking at the "Nope" region
* Then the "Go" button should be visible

`@fails`
### Example: a typo

* Given the page contains:

  ```html
  <section aria-label="One"><button>Go</button><h2>First</h2></section>
  <section aria-label="Two"><button>Stop</button><h2>Second</h2></section>
  ```

* Given I am looking at the "One" regoin
