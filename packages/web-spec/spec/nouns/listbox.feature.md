# Feature: Listbox

A **listbox** is a list that stays on the page, showing its options, as opposed to a combobox, which opens a list. Each entry in it is an **option**.

- **ARIA roles:** `listbox`, `option`
- **HTML:** `<option>`, `<optgroup>`
- **ARIA property:** `aria-multiselectable`
- **Pattern:** `listbox`
- **Sources:** [WAI-ARIA `listbox`](https://www.w3.org/TR/wai-aria-1.2/#listbox), [WAI-ARIA `option`](https://www.w3.org/TR/wai-aria-1.2/#option), [Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/)

## Rule: Lists that show their options are listboxes

### Example: a select with a size

* Given the page contains:

  ```html
  <label for="c">Color</label>
  <select id="c" size="3"><option>Red</option></select>
  ```

* Then the "Color" listbox should be visible
* And the "Color" combobox should not exist

### Example: a select that allows several

* Given the page contains:

  ```html
  <label for="c">Color</label>
  <select id="c" multiple><option>Red</option></select>
  ```

* Then the "Color" listbox should be visible

### Example: an element with the listbox role

* Given the page contains:

  ```html
  <div role="listbox" aria-label="Color"><div role="option">Red</div></div>
  ```

* Then the "Color" listbox should be visible

## Rule: Options can be found and checked

### Example: an option

* Given the page contains:

  ```html
  <label for="c">Color</label>
  <select id="c" size="3"><option>Red</option><option selected>Blue</option></select>
  ```

* Then the "Red" option should exist
* And the "Blue" option should be selected
* And the "Red" option should not be selected

### Example: counting options

* Given the page contains:

  ```html
  <label for="c">Color</label>
  <select id="c" size="3"><option>Red</option><option>Red and blue</option></select>
  ```

* Then 1 "Red" option should exist

### Example: a disabled option

* Given the page contains:

  ```html
  <label for="c">Color</label>
  <select id="c" size="3"><option disabled>Red</option><option>Blue</option></select>
  ```

* Then the "Red" option should be disabled
* And the "Blue" option should be enabled

### Example: options in a group

* Given the page contains:

  ```html
  <label for="c">Color</label>
  <select id="c" size="3"><optgroup label="Warm"><option>Red</option></optgroup></select>
  ```

* Then the "Red" option should exist

## Rule: Options can be chosen

### Example: one

* Given the page contains:

  ```html
  <label for="c">Color</label>
  <select id="c" size="3"><option>Red</option><option>Blue</option></select>
  ```

* When I select "Blue" from the "Color" listbox
* Then the "Blue" option should be selected

### Example: several, separated by commas

* Given the page contains:

  ```html
  <label for="c">Color</label>
  <select id="c" multiple><option>Red</option><option>Green</option><option>Blue</option></select>
  ```

* When I select "Red, Blue" from the "Color" listbox
* Then the "Red" option should be selected
* And the "Blue" option should be selected
* And the "Green" option should not be selected

### Example: a custom list that allows several

* Given the page contains:

  ```html
  <div role="listbox" aria-label="Color" aria-multiselectable="true">
    <div role="option" aria-selected="true">Red</div>
    <div role="option" aria-selected="false">Blue</div>
  </div>
  ```

* Then the "aria-multiselectable" attribute of the "Color" listbox should be "true"
* And the "Red" option should be selected
* And the "Blue" option should not be selected

`@fails`
### Example: an option that doesn't exist

* Given the page contains:

  ```html
  <div role="listbox" aria-label="Color"><div role="option">Red</div></div>
  ```

* When I select "Blue" from the "Color" listbox

`@fails`
### Example: a disabled option

Playwright waits for it to become enabled, so this fails by timing out.

* Given the page contains:

  ```html
  <label for="c">Color</label>
  <select id="c" size="3"><option>Red</option><option disabled>Blue</option></select>
  ```

* When I select "Blue" from the "Color" listbox
