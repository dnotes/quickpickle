# Feature: Button

A **button** is an element a user activates to perform an action, as opposed to a link, which takes them somewhere.

- **ARIA role:** `button`
- **Pattern:** `button`
- **HTML:** `<button>`, `<input type="button">`, `<input type="submit">`, `<input type="reset">`, `<input type="image">`
- **Name comes from:** `aria-labelledby`, `aria-label`, then its content or `value`
- **Sources:** [WAI-ARIA `button`](https://www.w3.org/TR/wai-aria-1.2/#button), [HTML `button`](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element)

## Rule: Anything with the button role is a button

### Example: a button element

* Given the page contains:

  ```html
  <button>Save</button>
  ```

* Then the "Save" button should be visible

### Example: an input of type submit

* Given the page contains:

  ```html
  <input type="submit" value="Save">
  ```

* Then the "Save" button should be visible

### Example: a div with the button role

* Given the page contains:

  ```html
  <div role="button" tabindex="0">Save</div>
  ```

* Then the "Save" button should be visible

### Example: a link with the button role is a button, and not a link

* Given the page contains:

  ```html
  <a href="#" role="button">Save</a>
  ```

* Then the "Save" button should be visible
* And the "Save" link should not exist

## Rule: A button is found by its accessible name or its text

### Example: its text

* Given the page contains:

  ```html
  <button>Save</button>
  ```

* Then the "Save" button should be visible

### Example: an aria-label

* Given the page contains:

  ```html
  <button aria-label="Close">×</button>
  ```

* Then the "Close" button should be visible

### Example: its text, when an aria-label gives it a different name

* Given the page contains:

  ```html
  <button aria-label="Close dialog">Cancel</button>
  ```

* Then the "Cancel" button should be visible

### Example: part of its name, in any case

* Given the page contains:

  ```html
  <button>Save changes</button>
  ```

* Then the "save" button should be visible

### Example: an exact match wins over a partial match

* Given the page contains:

  ```html
  <button onclick="document.title = 'wrong'">Save draft</button>
  <button onclick="document.title = 'right'">Save</button>
  ```

* When I click the "Save" button
* Then the title should be "right"

## Rule: A button can be counted and picked by position

### Example: counting

* Given the page contains:

  ```html
  <button>Save</button>
  <button>Save</button>
  ```

* Then 2 "Save" buttons should exist

### Example: picking the second

* Given the page contains:

  ```html
  <button>Save</button>
  <button disabled>Save</button>
  ```

* Then the 2nd "Save" button should be disabled

`@fails`
### Example: the wrong count fails

* Given the page contains:

  ```html
  <button>Save</button>
  <button>Save</button>
  <button>Save</button>
  ```

* Then 2 "Save" buttons should exist

`@fails`
### Example: the position counts, so the first being disabled says nothing about the second

* Given the page contains:

  ```html
  <button disabled>Save</button>
  <button>Save</button>
  ```

* Then the 2nd "Save" button should be disabled

### Example: a position can exist or not

* Given the page contains:

  ```html
  <button>Save</button>
  <button>Save</button>
  ```

* Then the 2nd "Save" button should exist
* And the 3rd "Save" button should not exist

`@fails`
### Example: a position that does not exist fails

* Given the page contains:

  ```html
  <button>Save</button>
  <button>Save</button>
  ```

* Then the 3rd "Save" button should exist

`@fails`
### Example: a position that does exist fails the negative

* Given the page contains:

  ```html
  <button>Save</button>
  <button>Save</button>
  ```

* Then the 2nd "Save" button should not exist

### Example: clicking by position

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'one'">Save</button>
  <button onclick="log.textContent = 'two'">Save</button>
  <p id="log"></p>
  ```

* When I click the 2nd "Save" button
* Then "two" should be on the page
* And "one" should not be on the page

`@fails`
### Example: clicking a position that does not exist fails

* Given the page contains:

  ```html
  <button>Save</button>
  ```

* When I click the 2nd "Save" button

## Rule: A hidden button exists, but is not visible

### Example: hidden and present

* Given the page contains:

  ```html
  <button style="display: none">Save</button>
  ```

* Then the "Save" button should be hidden
* And the "Save" button should exist
* And a hidden "Save" button should exist

### Example: absent

* Given the page contains:

  ```html
  <p>Nothing here</p>
  ```

* Then the "Save" button should be hidden
* And the "Save" button should not exist
* And a hidden "Save" button should not exist

### Example: displayed

* Given the page contains:

  ```html
  <button>Save</button>
  ```

* Then the "Save" button should be visible
* And the "Save" button should not be hidden
* And a hidden "Save" button should not exist
