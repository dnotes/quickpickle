# Feature: Radio

A **radio** is one choice in a set where only one can be chosen at a time. A set of them is a **radiogroup**.

- **ARIA roles:** `radio`, `radiogroup`
- **Pattern:** `radio`
- **Sources:** [WAI-ARIA `radio`](https://www.w3.org/TR/wai-aria-1.2/#radio), [WAI-ARIA `radiogroup`](https://www.w3.org/TR/wai-aria-1.2/#radiogroup), [Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/radio/)

## Rule: Native and custom radios are both radios

### Example: a radio input

* Given the page contains:

  ```html
  <label><input type="radio">Small</label>
  ```

* Then the "Small" radio should be visible

### Example: an element with the radio role

* Given the page contains:

  ```html
  <div role="radio" aria-checked="false" tabindex="0" aria-label="Small">o</div>
  ```

* Then the "Small" radio should be visible

### Example: a group with the radiogroup role

* Given the page contains:

  ```html
  <div role="radiogroup" aria-label="Size"><label><input type="radio">Small</label></div>
  ```

* Then the "Size" radiogroup should be visible

### Example: a fieldset is a group, not a radiogroup

* Given the page contains:

  ```html
  <fieldset><legend>Size</legend><label><input type="radio">Small</label></fieldset>
  ```

* Then the "Size" group should be visible
* And the "Size" radiogroup should not exist

## Rule: A radio can be chosen

### Example: by checking it

* Given the page contains:

  ```html
  <label><input type="radio" name="s">Small</label>
  ```

* When I check the "Small" radio
* Then the "Small" radio should be checked

### Example: by choosing it from its radiogroup

* Given the page contains:

  ```html
  <div role="radiogroup" aria-label="Size">
    <label><input type="radio" name="s">Small</label>
    <label><input type="radio" name="s">Large</label>
  </div>
  ```

* When I choose "Large" in the "Size" radiogroup
* Then the "Large" radio should be checked

### Example: by choosing it from a fieldset

* Given the page contains:

  ```html
  <fieldset><legend>Size</legend>
    <label><input type="radio" name="s">Small</label>
    <label><input type="radio" name="s">Large</label>
  </fieldset>
  ```

* When I choose "Large" in the "Size" group
* Then the "Large" radio should be checked

## Rule: Only one in a set can be chosen

### Example: choosing another clears the first

* Given the page contains:

  ```html
  <label><input type="radio" name="s" checked>Small</label>
  <label><input type="radio" name="s">Large</label>
  ```

* When I check the "Large" radio
* Then the "Large" radio should be checked
* And the "Small" radio should be unchecked

`@fails`
### Example: a checked radio can't be unchecked by itself

Browsers don't let a user do this, so the step fails. Choosing another radio is the only way.

* Given the page contains:

  ```html
  <label><input type="radio" name="s" checked>Small</label>
  ```

* When I uncheck the "Small" radio

### Example: an unchecked checkbox accepts it

* Given the page contains:

  ```html
  <label><input type="checkbox" checked>Small</label>
  ```

* When I uncheck the "Small" checkbox
* Then the "Small" checkbox should be unchecked
