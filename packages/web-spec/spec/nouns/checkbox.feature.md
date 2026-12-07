# Feature: Checkbox

A **checkbox** is a control a user can turn on and off, independently of any others.

- **ARIA role:** `checkbox`
- **HTML:** `<input>`
- **Pattern:** `checkbox`
- **Sources:** [WAI-ARIA `checkbox`](https://www.w3.org/TR/wai-aria-1.2/#checkbox), [HTML checkbox](https://html.spec.whatwg.org/multipage/input.html#checkbox-state-(type=checkbox)), [Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/)

## Rule: Native and custom checkboxes are both checkboxes

### Example: a checkbox input

* Given the page contains:

  ```html
  <label><input type="checkbox">Agree</label>
  ```

* Then the "Agree" checkbox should be visible

### Example: an element with the checkbox role

* Given the page contains:

  ```html
  <div role="checkbox" aria-checked="false" tabindex="0" aria-label="Agree">☐</div>
  ```

* Then the "Agree" checkbox should be visible

### Example: input also finds it

* Given the page contains:

  ```html
  <label><input type="checkbox">Agree</label>
  ```

* Then the "Agree" input should be visible

## Rule: A checkbox can be checked and unchecked

### Example: check

* Given the page contains:

  ```html
  <label><input type="checkbox">Agree</label>
  ```

* When I check the "Agree" checkbox
* Then the "Agree" checkbox should be checked

### Example: uncheck

* Given the page contains:

  ```html
  <label><input type="checkbox" checked>Agree</label>
  ```

* When I uncheck the "Agree" checkbox
* Then the "Agree" checkbox should be unchecked

### Example: check, then uncheck

* Given the page contains:

  ```html
  <label><input type="checkbox">Agree</label>
  ```

* When I check the "Agree" checkbox
* And I uncheck the "Agree" checkbox
* Then the "Agree" checkbox should be unchecked

### Example: checking a checked box leaves it checked

* Given the page contains:

  ```html
  <label><input type="checkbox" checked>Agree</label>
  ```

* When I check the "Agree" checkbox
* Then the "Agree" checkbox should be checked

### Example: unchecking an unchecked box leaves it unchecked

* Given the page contains:

  ```html
  <label><input type="checkbox">Agree</label>
  ```

* When I uncheck the "Agree" checkbox
* Then the "Agree" checkbox should be unchecked

### Example: a custom checkbox

* Given the page contains:

  ```html
  <div role="checkbox" aria-checked="false" tabindex="0" aria-label="Agree"
    onclick="this.setAttribute('aria-checked', this.getAttribute('aria-checked') !== 'true')">☐</div>
  ```

* When I check the "Agree" checkbox
* Then the "Agree" checkbox should be checked

### Example: clicking its label

* Given the page contains:

  ```html
  <label><input type="checkbox">Agree</label>
  ```

* When I click "Agree"
* Then the "Agree" checkbox should be checked

### Example: the page is told about the change

* Given the page contains:

  ```html
  <label><input type="checkbox" onchange="log.textContent = 'changed'">Agree</label>
  <p id="log"></p>
  ```

* When I check the "Agree" checkbox
* Then I should see "changed"

## Rule: Checked, unchecked and indeterminate are different states

### Example: unchecked is not checked

* Given the page contains:

  ```html
  <label><input type="checkbox">Agree</label>
  ```

* Then the "Agree" checkbox should be unchecked
* And the "Agree" checkbox should not be checked
* And the "Agree" checkbox should not be indeterminate

### Example: checked is not unchecked

* Given the page contains:

  ```html
  <label><input type="checkbox" checked>Agree</label>
  ```

* Then the "Agree" checkbox should be checked
* And the "Agree" checkbox should not be unchecked

### Example: indeterminate is neither

* Given the page contains:

  ```html
  <input type="checkbox" aria-label="All" id="a">
  <script>a.indeterminate = true</script>
  ```

* Then the "All" checkbox should be indeterminate
* And the "All" checkbox should not be checked

### Example: a custom checkbox can be indeterminate

* Given the page contains:

  ```html
  <div role="checkbox" aria-checked="mixed" tabindex="0" aria-label="All">▣</div>
  ```

* Then the "All" checkbox should be indeterminate

`@fails`
### Example: an unchecked box is not checked

* Given the page contains:

  ```html
  <label><input type="checkbox">Agree</label>
  ```

* Then the "Agree" checkbox should be checked

`@fails`
### Example: a checked box is not unchecked

* Given the page contains:

  ```html
  <label><input type="checkbox" checked>Agree</label>
  ```

* Then the "Agree" checkbox should be unchecked

## Rule: Checking fails when it can't be done

`@fails`
### Example: no such checkbox

* Given the page contains:

  ```html
  <p>Nothing here</p>
  ```

* When I check the "Agree" checkbox

`@fails`
### Example: a disabled checkbox

* Given the page contains:

  ```html
  <label><input type="checkbox" disabled>Agree</label>
  ```

* When I check the "Agree" checkbox
