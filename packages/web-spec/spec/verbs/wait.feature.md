# Feature: Wait

To **wait** is to hold off until something is true. Most steps already wait a little, so this is for things that take longer, or for saying plainly what a scenario depends on.

- **Words:** `wait`
- **Sources:** none: this is defined by the spec

## Rule: Steps can wait for an element

### Example: to appear

* Given the page contains:

  ```html
  <button hidden id="b">Save</button><script>setTimeout(() => b.hidden = false, 200)</script>
  ```

* When I wait for the "Save" button to be visible
* Then the "Save" button should be visible

### Example: to disappear

* Given the page contains:

  ```html
  <button id="b">Save</button><script>setTimeout(() => b.hidden = true, 200)</script>
  ```

* When I wait for the "Save" button to be hidden
* Then the "Save" button should be hidden

### Example: to be enabled

* Given the page contains:

  ```html
  <button disabled id="b">Save</button><script>setTimeout(() => b.disabled = false, 200)</script>
  ```

* When I wait for the "Save" button to be enabled
* Then the "Save" button should be enabled

### Example: to be checked

* Given the page contains:

  ```html
  <label><input type="checkbox" id="c">Agree</label><script>setTimeout(() => c.checked = true, 200)</script>
  ```

* When I wait for the "Agree" checkbox to be checked
* Then the "Agree" checkbox should be checked

### Example: to exist

* Given the page contains:

  ```html
  <script>setTimeout(() => document.body.insertAdjacentHTML('beforeend', '<button>Save</button>'), 200)</script>
  ```

* When I wait for the "Save" button to exist
* Then the "Save" button should exist

### Example: to not exist

* Given the page contains:

  ```html
  <button id="b">Save</button><script>setTimeout(() => b.remove(), 200)</script>
  ```

* When I wait for the "Save" button to not exist
* Then the "Save" button should not exist

### Example: something that's already true

* Given the page contains:

  ```html
  <button>Save</button>
  ```

* When I wait for the "Save" button to be visible
* Then the "Save" button should be visible

## Rule: Steps can wait for text

### Example: to appear

* Given the page contains:

  ```html
  <script>setTimeout(() => document.body.append('Welcome'), 200)</script>
  ```

* When I wait for "Welcome" to be visible
* Then I should see "Welcome"

### Example: to disappear

* Given the page contains:

  ```html
  <p id="p">Loading</p><script>setTimeout(() => p.remove(), 200)</script>
  ```

* When I wait for "Loading" to be hidden
* Then I should not see "Loading"

## Rule: Steps can wait for a time

### Example: milliseconds

* Given the page contains:

  ```html
  <script>setTimeout(() => document.body.append('Welcome'), 100)</script>
  ```

* When I wait 300ms
* Then I should see "Welcome"

## Rule: Waiting fails if it never happens

`@fails`
### Example: an element that never appears

* Given the page contains:

  ```html
  <p>Nothing here</p>
  ```

* When I wait for the "Save" button to be visible

`@fails`
### Example: text that never appears

* Given the page contains:

  ```html
  <p>Nothing here</p>
  ```

* When I wait for "Welcome" to be visible

`@fails`
### Example: an element that never leaves

* Given the page contains:

  ```html
  <button>Save</button>
  ```

* When I wait for the "Save" button to not exist

`@fails`
### Example: a typo

* Given the page contains:

  ```html
  <button>Save</button>
  ```

* When I wait for the "Save" butn to not exist

### Example: waiting for something to exist really waits

* Given the page contains:

  ```html
  <button onclick="log.textContent = document.querySelector('#late') ? 'there' : 'not yet'">Check</button>
  <p id="log"></p>
  <script>setTimeout(() => document.body.insertAdjacentHTML('beforeend', '<button id=late>Late</button>'), 300)</script>
  ```

* When I wait for the "Late" button to exist
* And I click the "Check" button
* Then I should see "there"

`@fails`
### Example: waiting for something that never exists fails

* Given the page contains:

  ```html
  <p>x</p>
  ```

* When I wait for the "Late" button to exist

### Example: waiting a while really waits

* Given the page contains:

  ```html
  <button onclick="log.textContent = performance.now() > 500 ? 'late' : 'early'">Check</button><p id="log"></p>
  ```

* When I wait 600ms
* And I click the "Check" button
* Then I should see "late"
