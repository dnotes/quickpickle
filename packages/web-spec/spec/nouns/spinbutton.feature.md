# Feature: Spinbutton

A **spinbutton** is a field for a number, usually with small arrows beside it. The word `input` finds one too, for anyone who'd rather not call it that.

- **ARIA role:** `spinbutton`
- **Pattern:** `spinbutton`
- **Sources:** [WAI-ARIA `spinbutton`](https://www.w3.org/TR/wai-aria-1.2/#spinbutton), [Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/)

## Rule: Number fields are spinbuttons

### Example: a number input

* Given the page contains:

  ```html
  <label>Quantity <input type="number"></label>
  ```

* Then the "Quantity" spinbutton should be visible
* And the "Quantity" input should be visible

### Example: an element with the spinbutton role

* Given the page contains:

  ```html
  <div role="spinbutton" aria-label="Quantity" aria-valuenow="3" tabindex="0">3</div>
  ```

* Then the "Quantity" spinbutton should be visible

## Rule: A number can be entered and compared

### Example: entering

* Given the page contains:

  ```html
  <label>Quantity <input type="number"></label>
  ```

* When I enter "5" in the "Quantity" spinbutton
* Then the "Quantity" spinbutton should be "5"

### Example: a value that is out of range is invalid

* Given the page contains:

  ```html
  <label>Quantity <input type="number" max="5" value="9"></label>
  ```

* Then the "Quantity" spinbutton should be invalid

### Example: a value in range is valid

* Given the page contains:

  ```html
  <label>Quantity <input type="number" max="5" value="3"></label>
  ```

* Then the "Quantity" spinbutton should be valid

`@fails`
### Example: text can't be entered

* Given the page contains:

  ```html
  <label>Quantity <input type="number"></label>
  ```

* When I enter "many" in the "Quantity" spinbutton

## Rule: The arrow keys change it

### Example: up

* Given the page contains:

  ```html
  <label>Quantity <input type="number" value="5"></label>
  ```

* When I press ArrowUp in the "Quantity" spinbutton
* Then the "Quantity" spinbutton should be "6"

### Example: down

* Given the page contains:

  ```html
  <label>Quantity <input type="number" value="5"></label>
  ```

* When I press ArrowDown in the "Quantity" spinbutton
* Then the "Quantity" spinbutton should be "4"
