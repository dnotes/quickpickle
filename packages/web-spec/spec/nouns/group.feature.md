# Feature: Group

A **group** is a set of related controls, usually drawn with a border and a caption.

- **ARIA role:** `group`
- **HTML:** `<fieldset>`, `<legend>`
- **Sources:** [WAI-ARIA `group`](https://www.w3.org/TR/wai-aria-1.2/#group), [HTML `fieldset`](https://html.spec.whatwg.org/multipage/form-elements.html#the-fieldset-element)

## Rule: A group is named by its caption

### Example: a fieldset with a legend

* Given the page contains:

  ```html
  <fieldset><legend>Address</legend><label>City <input></label></fieldset>
  ```

* Then the "Address" group should be visible

### Example: an element with the group role

* Given the page contains:

  ```html
  <div role="group" aria-label="Address"><label>City <input></label></div>
  ```

* Then the "Address" group should be visible

## Rule: Things in a group can be picked out

### Example: a control

* Given the page contains:

  ```html
  <fieldset><legend>Billing</legend><label>City <input></label></fieldset>
  <fieldset><legend>Shipping</legend><label>City <input></label></fieldset>
  ```

* When I enter "Oslo" in the "City" textbox in the "Shipping" group
* Then the 2nd "City" textbox should be "Oslo"
* And the first "City" textbox should be empty

## Rule: Disabling a group disables everything in it

### Example: a disabled fieldset

* Given the page contains:

  ```html
  <fieldset disabled><legend>Address</legend><label>City <input></label><button>Go</button></fieldset>
  ```

* Then the "City" textbox should be disabled
* And the "Go" button should be disabled
