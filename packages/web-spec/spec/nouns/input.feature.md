# Feature: Input

The word **input** means any form control, found by its label or placeholder, so nobody has to know what ARIA calls it.

- **Words:** `input`
- **HTML:** `<input>`
- **ARIA property:** `aria-placeholder`
- **Sources:** [HTML forms](https://html.spec.whatwg.org/multipage/forms.html)

## Rule: It finds any form control

### Example: fields of every type

* Given the page contains:

  ```html
  <label>Text <input></label>
  <label>Number <input type="number"></label>
  <label>Range <input type="range"></label>
  <label>Date <input type="date"></label>
  <label>Password <input type="password"></label>
  <label>Box <input type="checkbox"></label>
  <label>Dot <input type="radio"></label>
  <label>File <input type="file"></label>
  ```

* Then the "Text" input should be visible
* And the "Number" input should be visible
* And the "Range" input should be visible
* And the "Date" input should be visible
* And the "Password" input should be visible
* And the "Box" input should be visible
* And the "Dot" input should be visible
* And the "File" input should be visible

### Example: a textarea and a dropdown

* Given the page contains:

  ```html
  <label>Bio <textarea></textarea></label>
  <label for="c">Color</label>
  <select id="c"><option>Red</option></select>
  ```

* Then the "Bio" input should be visible
* And the "Color" input should be visible

### Example: an editable element with no role

* Given the page contains:

  ```html
  <div contenteditable="true" aria-label="Notes">x</div>
  ```

* Then the "Notes" input should be visible

### Example: custom controls

* Given the page contains:

  ```html
  <div role="spinbutton" aria-label="Spin" tabindex="0">1</div>
  <div role="slider" aria-label="Knob" tabindex="0">1</div>
  <div role="combobox" aria-label="Pick" tabindex="0">1</div>
  <div role="switch" aria-label="Flip" aria-checked="false" tabindex="0">1</div>
  ```

* Then the "Spin" input should be visible
* And the "Knob" input should be visible
* And the "Pick" input should be visible
* And the "Flip" input should be visible

## Rule: It finds a control by its label or placeholder

### Example: a label

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* Then the "Name" input should be visible

### Example: a placeholder

* Given the page contains:

  ```html
  <input placeholder="Your name">
  ```

* Then the "Your name" input should be visible

### Example: an ARIA placeholder

* Given the page contains:

  ```html
  <div role="textbox" aria-placeholder="Your name" contenteditable="true">x</div>
  ```

* Then the "Your name" input should be visible

### Example: part of a label, in any case

* Given the page contains:

  ```html
  <label>Your full name <input></label>
  ```

* Then the "full NAME" input should be visible

### Example: an exact match wins

* Given the page contains:

  ```html
  <label>Name of pet <input class="pet"></label>
  <label>Name <input class="own"></label>
  ```

* Then the "Name" input should have the "own" class

## Rule: It finds nothing except form controls

### Example: other labelled elements

* Given the page contains:

  ```html
  <nav aria-label="Main">x</nav>
  <button aria-label="Close">x</button>
  <a href="/" aria-label="Docs">x</a>
  <div aria-label="Plain">x</div>
  ```

* Then the "Main" input should not exist
* And the "Close" input should not exist
* And the "Docs" input should not exist
* And the "Plain" input should not exist

## Rule: It can be used like any other word

### Example: entering a value

* Given the page contains:

  ```html
  <label>Quantity <input type="number"></label>
  ```

* When I enter "5" in the "Quantity" input
* Then the "Quantity" input should be "5"

### Example: checking

* Given the page contains:

  ```html
  <label><input type="checkbox">Agree</label>
  ```

* When I check the "Agree" input
* Then the "Agree" input should be checked
