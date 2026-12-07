# Feature: Region

A **region** is a section of a page that matters enough to have a name.

- **ARIA role:** `region`
- **HTML:** `<section>`
- **Pattern:** `landmarks`
- **Sources:** [WAI-ARIA `region`](https://www.w3.org/TR/wai-aria-1.2/#region)

## Rule: A section needs a name to be a region

### Example: a section with a label

* Given the page contains:

  ```html
  <section aria-label="Intro">Hello</section>
  ```

* Then the "Intro" region should be visible

### Example: a section labelled by its heading

* Given the page contains:

  ```html
  <section aria-labelledby="t"><h2 id="t">Intro</h2></section>
  ```

* Then the "Intro" region should be visible

### Example: an element with the role

* Given the page contains:

  ```html
  <div role="region" aria-label="Intro">Hello</div>
  ```

* Then the "Intro" region should be visible

### Example: a section with no name is not a region

* Given the page contains:

  ```html
  <section>Hello</section>
  ```

* Then the "Hello" region should not exist

## Rule: A region can scope other steps

### Example: text

* Given the page contains:

  ```html
  <section aria-label="Intro">Hello</section>
  ```

* Then "Hello" should be in the "Intro" region

### Example: an element

* Given the page contains:

  ```html
  <section aria-label="Intro"><button>Go</button></section>
  ```

* Then the "Go" button should be in the "Intro" region

### Example: looking at it

* Given the page contains:

  ```html
  <section aria-label="Intro"><button>Go</button></section><button>Stop</button>
  ```

* Given I am looking at the "Intro" region
* Then the "Go" button should be visible
* And the "Stop" button should not exist

`@fails`
### Example: a region that doesn't exist

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* When I click the "Go" button in the "Nope" region

### Example: clicking in an existing region

* Given the page contains:

  ```html
  <section aria-label="Intro"><button onclick="document.title = 'clicked'">Go</button></section>
  ```

* When I click the "Go" button in the "Intro" region
* Then the title should be "clicked"
