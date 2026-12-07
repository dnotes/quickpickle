# Feature: Combobox

A **combobox** is a control that shows one value and lets a user pick another from a list, which most people call a dropdown.

- **ARIA role:** `combobox`
- **HTML:** `<select>`, `<datalist>`, `<selectedcontent>`
- **ARIA property:** `aria-autocomplete`
- **Pattern:** `combobox`
- **Sources:** [WAI-ARIA `combobox`](https://www.w3.org/TR/wai-aria-1.2/#combobox), [Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/)

## Rule: Dropdowns and text fields with suggestions are comboboxes

### Example: a select

* Given the page contains:

  ```html
  <label for="c">Color</label>
  <select id="c"><option>Red</option></select>
  ```

* Then the "Color" combobox should be visible

### Example: a text field with a list of suggestions

* Given the page contains:

  ```html
  <label>Color <input list="d"></label>
  <datalist id="d"><option>Red</option></datalist>
  ```

* Then the "Color" combobox should be visible
* And the "Color" textbox should not exist

### Example: an element with the combobox role

* Given the page contains:

  ```html
  <div role="combobox" aria-label="Color" aria-expanded="false" tabindex="0">Red</div>
  ```

* Then the "Color" combobox should be visible

### Example: a field with autocomplete

* Given the page contains:

  ```html
  <input role="combobox" aria-autocomplete="list" aria-expanded="false" aria-label="City">
  ```

* Then the "aria-autocomplete" attribute of the "City" combobox should be "list"

## Rule: Its value can be compared

### Example: the first option is the default

* Given the page contains:

  ```html
  <label for="c">Color</label>
  <select id="c"><option>Red</option><option>Blue</option></select>
  ```

* Then the "Color" combobox should be "Red"

### Example: the selected option

* Given the page contains:

  ```html
  <label for="c">Color</label>
  <select id="c"><option>Red</option><option selected>Blue</option></select>
  ```

* Then the "Color" combobox should be "Blue"

### Example: an option whose value differs from its text

* Given the page contains:

  ```html
  <label for="c">Color</label>
  <select id="c"><option value="r">Red</option><option value="b">Blue</option></select>
  ```

* When I select "Blue" from the "Color" combobox
* Then the "Blue" option should be selected

## Rule: A value can be chosen

### Example: a select

* Given the page contains:

  ```html
  <label for="c">Color</label>
  <select id="c"><option>Red</option><option>Blue</option></select>
  ```

* When I choose "Blue" from the "Color" combobox
* Then the "Color" combobox should be "Blue"

### Example: a text field with suggestions takes any text

* Given the page contains:

  ```html
  <label>Color <input list="d"></label>
  <datalist id="d"><option>Red</option></datalist>
  ```

* When I enter "Teal" in the "Color" combobox
* Then the "Color" combobox should be "Teal"

### Example: a styled element that opens a list

* Given the page contains:

  ```html
  <div id="b" role="combobox" aria-label="Color" aria-expanded="false" tabindex="0" onclick="choices.hidden = false">Pick</div>
  <div id="choices" role="listbox" hidden>
    <div role="option" onclick="b.textContent = 'Blue'; choices.hidden = true">Blue</div>
  </div>
  ```

* When I select "Blue" from the "Color" combobox
* Then the "Color" combobox should be "Blue"

`@fails`
### Example: a disabled dropdown

* Given the page contains:

  ```html
  <label for="c">Color</label>
  <select id="c" disabled><option>Red</option><option>Blue</option></select>
  ```

* When I select "Blue" from the "Color" combobox

## Rule: It can be open or closed

### Example: expanded

* Given the page contains:

  ```html
  <div role="combobox" aria-label="Color" aria-expanded="true" tabindex="0">x</div>
  ```

* Then the "Color" combobox should be expanded
* And the "Color" combobox should not be collapsed

### Example: collapsed

* Given the page contains:

  ```html
  <div role="combobox" aria-label="Color" aria-expanded="false" tabindex="0">x</div>
  ```

* Then the "Color" combobox should be collapsed
* And the "Color" combobox should not be expanded
