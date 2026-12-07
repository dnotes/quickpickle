# Feature: Accessible Name

An element's **accessible name** is what assistive technology calls it, and it's how `{string} {word}` finds most elements. Visible text works too, because that's what most people would say.

- **ARIA properties:** `aria-label`, `aria-labelledby`
- **HTML:** `<label>`
- **Sources:** [Accessible Name and Description Computation](https://www.w3.org/TR/accname-1.2/)

## Rule: A name can come from several places

### Example: a label around the control

* Given the page contains:

  ```html
  <label>City <input></label>
  ```

* Then the "City" textbox should exist

### Example: a label pointing to it

* Given the page contains:

  ```html
  <label for="c">City</label><input id="c">
  ```

* Then the "City" textbox should exist

### Example: aria-label

* Given the page contains:

  ```html
  <input aria-label="City">
  ```

* Then the "City" textbox should exist

### Example: aria-labelledby

* Given the page contains:

  ```html
  <span id="l">City</span><input aria-labelledby="l">
  ```

* Then the "City" textbox should exist

### Example: the content of a button

* Given the page contains:

  ```html
  <button>Save</button>
  ```

* Then the "Save" button should exist

### Example: the value of an input button

* Given the page contains:

  ```html
  <input type="submit" value="Save">
  ```

* Then the "Save" button should exist

### Example: the alt text of an image

* Given the page contains:

  ```html
  <img alt="Logo" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" width="20" height="20">
  ```

* Then the "Logo" img should exist
* And the "Logo" image should exist

## Rule: Visible text also finds an element, for every role

### Example: a list item

* Given the page contains:

  ```html
  <ul><li>One</li></ul>
  ```

* Then the "One" listitem should be visible

### Example: a paragraph

* Given the page contains:

  ```html
  <p>Hello there</p>
  ```

* Then the "Hello" paragraph should be visible

### Example: an alert

* Given the page contains:

  ```html
  <div role="alert">Saved!</div>
  ```

* Then the "Saved" alert should be visible

### Example: a status

* Given the page contains:

  ```html
  <div role="status">Ready</div>
  ```

* Then the "Ready" status should be visible

### Example: a navigation

* Given the page contains:

  ```html
  <nav>Home</nav>
  ```

* Then the "Home" navigation should be visible

### Example: an unlabelled dialog

* Given the page contains:

  ```html
  <div role="dialog">Are you sure?</div>
  ```

* Then the "Are you sure" dialog should be visible

### Example: an article

* Given the page contains:

  ```html
  <article>News</article>
  ```

* Then the "News" article should be visible

### Example: text, when a label says something else

* Given the page contains:

  ```html
  <button aria-label="Close dialog">Cancel</button>
  ```

* Then the "Close dialog" button should exist
* And the "Cancel" button should exist

## Rule: Partial matches work, and an exact match wins

### Example: part of a name, in any case

* Given the page contains:

  ```html
  <button>Save changes</button>
  ```

* Then the "save" button should exist

### Example: exact wins over partial

* Given the page contains:

  ```html
  <button class="long">Save changes</button><button class="short">Save</button>
  ```

* Then the "Save" button should have the "short" class

### Example: exact wins, for text too

* Given the page contains:

  ```html
  <ul><li class="long">One more</li><li class="short">One</li></ul>
  ```

* Then the "One" listitem should have the "short" class

### Example: nothing matches

* Given the page contains:

  ```html
  <button>Save</button>
  ```

* Then the "Delete" button should not exist
