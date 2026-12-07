# Feature: Element

The word **element** means that the string is a CSS selector, for the cases that absolutely require one, because sites aren't always built to the standards testers would wish.

- **Words:** `element`
- **Sources:** [Selectors](https://www.w3.org/TR/selectors-4/)

## Rule: The string is a CSS selector

### Example: a class

* Given the page contains:

  ```html
  <div class="card">Pro</div>
  ```

* Then the ".card" element should be visible

### Example: a tag

* Given the page contains:

  ```html
  <ul><li>One</li></ul>
  ```

* Then the "li" element should be visible

### Example: a selector with quotes in it

* Given the page contains:

  ```html
  <a href="#x">X</a>
  ```

* Then the 'a[href="#x"]' element should be visible

### Example: text inside it

* Given the page contains:

  ```html
  <ul><li>First</li></ul>
  ```

* Then "First" should be in an "li" element

### Example: counting

* Given the page contains:

  ```html
  <ul><li>One</li><li>Two</li></ul>
  ```

* Then 2 "li" elements should exist

### Example: by position

* Given the page contains:

  ```html
  <ul><li>One</li><li>Two</li></ul>
  ```

* Then the last "li" element should contain "Two"

### Example: a hidden element

* Given the page contains:

  ```html
  <div class="card" hidden>Pro</div>
  ```

* Then the ".card" element should be hidden
* And the ".card" element should exist

### Example: no match

* Given the page contains:

  ```html
  <p>Nothing here</p>
  ```

* Then the ".card" element should not exist

## Rule: Any other word that is not an ARIA role is an error

### Example: a real role works

* Given the page contains:

  ```html
  <button>Save</button>
  ```

* Then the "Save" button should be visible
* And the "Nope" button should not exist
* And the "Nope" button should be hidden

`@fails`
### Example: a typo, with should be visible

* Given the page contains:

  ```html
  <button>Save</button>
  ```

* Then the "Save" butn should be visible

`@fails`
### Example: a typo, with should not exist

Without this rule, a typo would pass here without checking anything.

* Given the page contains:

  ```html
  <button>Save</button>
  ```

* Then the "Save" butn should not exist

`@fails`
### Example: a typo, with should be hidden

* Given the page contains:

  ```html
  <button>Save</button>
  ```

* Then the "Save" butn should be hidden

`@fails`
### Example: a word that sounds like a role

Accordion is a common pattern, but not an ARIA role. A site can define it by overriding the step.

* Given the page contains:

  ```html
  <p>Nothing here</p>
  ```

* Then the "FAQ" accordion should be hidden

`@fails`
### Example: a made-up role on the page doesn't make it real

* Given the page contains:

  ```html
  <div role="accordion" aria-label="FAQ">x</div>
  ```

* Then the "FAQ" accordion should be visible
