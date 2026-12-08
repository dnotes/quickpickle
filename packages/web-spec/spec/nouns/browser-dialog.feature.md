# Feature: Browser Dialog

A **browser dialog** is a window the browser draws itself, which stops the page until a user answers it. A dialog built into the page is an ordinary element: see Dialog.

- **Words:** `dialog`, `alert`, `confirm`, `prompt`, `beforeunload`, `accept`, `dismiss`
- **DOM events:** `beforeunload`
- **Sources:** [HTML user prompts](https://html.spec.whatwg.org/multipage/timers-and-user-prompts.html#user-prompts)

## Rule: Scenarios read in the order things happen

### Example: an alert

* Given the page contains:

  ```html
  <button onclick="alert('Hello'); log.textContent = 'closed'">Go</button>
  <p id="log"></p>
  ```

* When I click the "Go" button
* Then the browser alert should be open
* And the browser alert should contain "Hello"
* When I accept the browser alert
* Then I should see "closed"

### Example: accepting a confirm

* Given the page contains:

  ```html
  <button onclick="log.textContent = confirm('Are you sure?') ? 'yes' : 'no'">Go</button>
  <p id="log"></p>
  ```

* When I click the "Go" button
* Then the browser confirm should be "Are you sure?"
* When I accept the browser confirm
* Then I should see "yes"

### Example: dismissing a confirm

* Given the page contains:

  ```html
  <button onclick="log.textContent = confirm('Are you sure?') ? 'yes' : 'no'">Go</button>
  <p id="log"></p>
  ```

* When I click the "Go" button
* And I dismiss the browser confirm
* Then I should see "no"

### Example: answering a prompt

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'got ' + prompt('Your name?')">Go</button>
  <p id="log"></p>
  ```

* When I click the "Go" button
* Then the browser prompt should contain "Your name"
* When I enter "Ann" in the browser prompt
* Then I should see "got Ann"

### Example: dismissing a prompt

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'got ' + prompt('Your name?')">Go</button>
  <p id="log"></p>
  ```

* When I click the "Go" button
* And I dismiss the browser prompt
* Then I should see "got null"

### Example: one after another

* Given the page contains:

  ```html
  <button onclick="alert('First'); alert('Second'); log.textContent = 'done'">Go</button>
  <p id="log"></p>
  ```

* When I click the "Go" button
* Then the browser alert should contain "First"
* When I accept the browser alert
* Then the browser alert should contain "Second"
* When I accept the browser alert
* Then I should see "done"

### Example: opened by the keyboard

* Given the page contains:

  ```html
  <button onclick="alert('Hello')">Go</button>
  ```

* When I focus the "Go" button
* And I press Enter
* Then the browser alert should be open
* When I accept the browser alert

## Rule: The word says which kind

### Example: dialog means any kind

* Given the page contains:

  ```html
  <button onclick="log.textContent = confirm('Are you sure?') ? 'yes' : 'no'">Go</button>
  <p id="log"></p>
  ```

* When I click the "Go" button
* Then the browser dialog should be open
* And the browser dialog should contain "Are you sure"
* When I accept the browser dialog
* Then I should see "yes"

### Example: other kinds are not open

* Given the page contains:

  ```html
  <button onclick="log.textContent = confirm('Are you sure?') ? 'yes' : 'no'">Go</button>
  <p id="log"></p>
  ```

* When I click the "Go" button
* Then the browser confirm should be open
* And the browser alert should not be open
* And the browser prompt should not be open
* When I accept the browser confirm

`@fails`
### Example: accepting the wrong kind

* Given the page contains:

  ```html
  <button onclick="log.textContent = confirm('Are you sure?') ? 'yes' : 'no'">Go</button>
  <p id="log"></p>
  ```

* When I click the "Go" button
* And I accept the browser alert

`@fails`
### Example: asking whether the wrong kind is open

* Given the page contains:

  ```html
  <button onclick="log.textContent = confirm('Are you sure?') ? 'yes' : 'no'">Go</button>
  <p id="log"></p>
  ```

* When I click the "Go" button
* Then the browser alert should be open

## Rule: When none is open

### Example: it says so

* Given the page contains:

  ```html
  <p>Nothing here</p>
  ```

* Then the browser dialog should not be open

### Example: a dialog in the page doesn't count

* Given the page contains:

  ```html
  <dialog open aria-label="Confirm">Are you sure?</dialog>
  ```

* Then the browser dialog should not be open

`@fails`
### Example: it can't be open

* Given the page contains:

  ```html
  <p>Nothing here</p>
  ```

* Then the browser dialog should be open

`@fails`
### Example: it can't be accepted

* Given the page contains:

  ```html
  <p>Nothing here</p>
  ```

* When I accept the browser dialog

`@fails`
### Example: it can't be dismissed

* Given the page contains:

  ```html
  <p>Nothing here</p>
  ```

* When I dismiss the browser dialog

`@fails`
### Example: it has no text to compare

* Given the page contains:

  ```html
  <p>Nothing here</p>
  ```

* Then the browser dialog should contain "Hello"

## Rule: While one is open, everything else fails straight away

### Example: the page can be checked once it is answered

* Given the page contains:

  ```html
  <button onclick="alert('Hello'); log.textContent = 'closed'">Go</button>
  <p id="log"></p>
  ```

* When I click the "Go" button
* And I accept the browser alert
* Then the "Go" button should be visible

`@fails`
### Example: checking the page

The page is frozen, so a real check would hang until it timed out. A library should say that a dialog is open.

* Given the page contains:

  ```html
  <button onclick="alert('Hello'); log.textContent = 'closed'">Go</button>
  <p id="log"></p>
  ```

* When I click the "Go" button
* Then the "Go" button should be visible

`@fails`
### Example: clicking something

* Given the page contains:

  ```html
  <button onclick="alert('Hello'); log.textContent = 'closed'">Go</button>
  <p id="log"></p>
  ```

* When I click the "Go" button
* And I click the "Go" button

## Rule: A dialog left open fails the scenario

`@fails`
### Example: nobody answered it

Otherwise, a dialog nobody expected would go unnoticed.

* Given the page contains:

  ```html
  <button onclick="alert('Hello'); log.textContent = 'closed'">Go</button>
  <p id="log"></p>
  ```

* When I click the "Go" button

## Rule: Leaving a page can open one

### Example: accepting leaves the page

* Given the page contains:

  ```html
  <a href="/next">Leave</a>
  <script>addEventListener('beforeunload', (e) => { e.preventDefault(); e.returnValue = 'Unsaved' })</script>
  ```

* When I click the "Leave" link
* Then the browser beforeunload should be open
* When I accept the browser beforeunload
* Then the url should end with "/next"

### Example: dismissing stays on the page

* Given the page contains:

  ```html
  <a href="/next">Leave</a>
  <script>addEventListener('beforeunload', (e) => { e.preventDefault(); e.returnValue = 'Unsaved' })</script>
  ```

* When I click the "Leave" link
* And I dismiss the browser beforeunload
* Then the url should not contain "/next"

### Example: going somewhere else opens it too

* Given the page contains:

  ```html
  <a href="/next">Leave</a>
  <script>addEventListener('beforeunload', (e) => { e.preventDefault(); e.returnValue = 'Unsaved' })</script>
  ```

* When I click the "Leave" link
* And I dismiss the browser beforeunload
* And I go to "/other"
* Then the browser beforeunload should be open
* When I accept the browser beforeunload
* Then the url should end with "/other"
