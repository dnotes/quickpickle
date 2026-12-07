# Feature: Check

To **check** a control is to turn it on, and to **uncheck** it is to turn it off. Doing either to a control that's already that way changes nothing.

- **Words:** `check`, `uncheck`
- **Sources:** [HTML checkbox](https://html.spec.whatwg.org/multipage/input.html#checkbox-state-(type=checkbox))

## Rule: It works on anything with a checked state

### Example: a checkbox

* Given the page contains:

  ```html
  <label><input type="checkbox">Agree</label>
  ```

* When I check the "Agree" checkbox
* Then the "Agree" checkbox should be checked

### Example: a radio

* Given the page contains:

  ```html
  <label><input type="radio">Agree</label>
  ```

* When I check the "Agree" radio
* Then the "Agree" radio should be checked

### Example: a switch

* Given the page contains:

  ```html
  <label><input type="checkbox" role="switch">Agree</label>
  ```

* When I check the "Agree" switch
* Then the "Agree" switch should be checked

### Example: input finds any of them

* Given the page contains:

  ```html
  <label><input type="checkbox">Agree</label>
  ```

* When I check the "Agree" input
* And I uncheck the "Agree" input
* Then the "Agree" input should be unchecked

## Rule: It fails on anything without one

`@fails`
### Example: a button

* Given the page contains:

  ```html
  <button>Agree</button>
  ```

* When I check the "Agree" button

`@fails`
### Example: a textbox

* Given the page contains:

  ```html
  <label>Agree <input></label>
  ```

* When I uncheck the "Agree" textbox

`@fails`
### Example: a disabled checkbox

* Given the page contains:

  ```html
  <label><input type="checkbox" disabled>Agree</label>
  ```

* When I check the "Agree" checkbox

`@fails`
### Example: no match

* Given the page contains:

  ```html
  <p>Nothing here</p>
  ```

* When I uncheck the "Agree" checkbox

### Example: a checkbox accepts both

* Given the page contains:

  ```html
  <label><input type="checkbox" checked>Agree</label>
  ```

* When I uncheck the "Agree" checkbox
* And I check the "Agree" checkbox
* Then the "Agree" checkbox should be checked
