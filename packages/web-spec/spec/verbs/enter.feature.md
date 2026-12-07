# Feature: Enter

To **enter** a value is to give a form control that value, whatever kind of control it is. `select` and `choose` are the same step, because the intended action is clear either way.

- **Words:** `enter`, `select`, `choose`
- **DOM events:** `change`
- **Sources:** [HTML forms](https://html.spec.whatwg.org/multipage/forms.html)

Use `I check` for checkboxes and `I upload` for files. Use `I type` to test what happens on each keystroke.

## Rule: The verb and preposition don't change what happens

### Example: enter in

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* When I enter "Ann" in the "Name" textbox
* Then the "Name" textbox should be "Ann"

### Example: enter for

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* When I enter "Ann" for the "Name" textbox
* Then the "Name" textbox should be "Ann"

### Example: select from

* Given the page contains:

  ```html
  <label for="c">Color</label>
  <select id="c"><option>Red</option><option>Blue</option></select>
  ```

* When I select "Blue" from the "Color" combobox
* Then the "Color" combobox should be "Blue"

### Example: choose in, on a textbox

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* When I choose "Ann" in the "Name" textbox
* Then the "Name" textbox should be "Ann"

### Example: enter, on a dropdown

* Given the page contains:

  ```html
  <label for="c">Color</label>
  <select id="c"><option>Red</option><option>Blue</option></select>
  ```

* When I enter "Blue" in the "Color" combobox
* Then the "Color" combobox should be "Blue"

## Rule: The step works on every kind of control

### Example: a textarea

* Given the page contains:

  ```html
  <label>Bio <textarea></textarea></label>
  ```

* When I enter "Hello" in the "Bio" textbox
* Then the "Bio" textbox should be "Hello"

### Example: a number

* Given the page contains:

  ```html
  <label>Quantity <input type="number"></label>
  ```

* When I enter "5" in the "Quantity" spinbutton
* Then the "Quantity" spinbutton should be "5"

### Example: a date, in the format HTML uses

* Given the page contains:

  ```html
  <label>Start <input type="date"></label>
  ```

* When I enter "2026-12-07" in the "Start" input
* Then the "Start" input should be "2026-12-07"

### Example: a color

* Given the page contains:

  ```html
  <label>Accent <input type="color"></label>
  ```

* When I enter "#ff0000" in the "Accent" input
* Then the "Accent" input should be "#ff0000"

### Example: a range

* Given the page contains:

  ```html
  <label>Volume <input type="range"></label>
  ```

* When I enter "7" in the "Volume" slider
* Then the "Volume" slider should be "7"

### Example: a list that shows several options

* Given the page contains:

  ```html
  <label for="c">Color</label>
  <select id="c" size="3"><option>Red</option><option>Blue</option></select>
  ```

* When I select "Blue" from the "Color" listbox
* Then the "Color" listbox should be "Blue"

### Example: a custom listbox

* Given the page contains:

  ```html
  <div role="listbox" aria-label="Color">
    <div role="option" aria-selected="false" onclick="this.setAttribute('aria-selected', 'true')">Red</div>
    <div role="option" aria-selected="false" onclick="this.setAttribute('aria-selected', 'true')">Blue</div>
  </div>
  ```

* When I select "Blue" from the "Color" listbox
* Then the "Blue" option should be selected
* And the "Red" option should not be selected

### Example: a custom combobox that opens a list

* Given the page contains:

  ```html
  <label for="c">Color</label>
  <input id="c" role="combobox" aria-expanded="false" aria-controls="choices"
    onfocus="choices.hidden = false; this.setAttribute('aria-expanded', 'true')">
  <ul id="choices" role="listbox" aria-label="Choices" hidden>
    <li role="option" onclick="c.value = 'Blue'; choices.hidden = true">Blue</li>
  </ul>
  ```

* When I select "Blue" from the "Color" combobox
* Then the "Color" combobox should be "Blue"

### Example: a radio group

* Given the page contains:

  ```html
  <div role="radiogroup" aria-label="Size">
    <label><input type="radio" name="s">Small</label>
    <label><input type="radio" name="s">Large</label>
  </div>
  ```

* When I choose "Large" in the "Size" radiogroup
* Then the "Large" radio should be checked
* And the "Small" radio should not be checked

## Rule: Entering replaces what was there

### Example: a field with a value

* Given the page contains:

  ```html
  <input aria-label="Name" value="Bob">
  ```

* When I enter "Ann" in the "Name" textbox
* Then the "Name" textbox should be "Ann"

### Example: entering twice

* Given the page contains:

  ```html
  <input aria-label="Name">
  ```

* When I enter "Ann" in the "Name" textbox
* And I enter "Bob" in the "Name" textbox
* Then the "Name" textbox should be "Bob"

## Rule: The page is told about the change, as it would be for a user

A browser only fires `change` on a text field when focus leaves it, so entering a value doesn't fire it by itself. The field keeps focus, so that the next step can be `I press Enter`.

### Example: a text field, before leaving it

* Given the page contains:

  ```html
  <input aria-label="Name" oninput="log.textContent += 'input '" onchange="log.textContent += 'change '">
  <p id="log"></p>
  ```

* When I enter "Ann" in the "Name" textbox
* Then I should see "input"
* And I should not see "change"
* And the "Name" textbox should be focused

### Example: a text field, after leaving it

* Given the page contains:

  ```html
  <input aria-label="Name" oninput="log.textContent += 'input '" onchange="log.textContent += 'change '">
  <p id="log"></p>
  ```

* When I enter "Ann" in the "Name" textbox
* And I blur the "Name" textbox
* Then I should see "input change"

### Example: a dropdown

* Given the page contains:

  ```html
  <label for="c">Color</label>
  <select id="c" onchange="log.textContent = 'chose ' + this.value"><option>Red</option><option>Blue</option></select>
  <p id="log"></p>
  ```

* When I select "Blue" from the "Color" combobox
* Then I should see "chose Blue"

## Rule: Long text and whole forms have their own forms

### Example: long text

* Given the page contains:

  ```html
  <label>Bio <textarea></textarea></label>
  ```

* When I enter the following in the "Bio" textbox:

  ```
  First line
  Second line
  ```

* Then the "Bio" textbox should start with "First line"
* And the "Bio" textbox should end with "Second line"

### Example: a whole form, with a name, a word and a value for each control

* Given the page contains:

  ```html
  <label>Name <input></label>
  <label for="c">Color</label>
  <select id="c"><option>Red</option><option>Blue</option></select>
  ```

* When I enter the following:
  | Name  | textbox  | Ann  |
  | Color | combobox | Blue |
* Then the "Name" textbox should be "Ann"
* And the "Color" combobox should be "Blue"

## Rule: A form can be picked by where it is

### Example: two fields with the same name

* Given the page contains:

  ```html
  <form aria-label="Billing"><label>Name <input></label></form>
  <form aria-label="Shipping"><label>Name <input></label></form>
  ```

* When I enter "Ann" in the "Name" textbox in the "Shipping" form
* Then the 2nd "Name" textbox should be "Ann"
* And the 1st "Name" textbox should be empty

### Example: by position

* Given the page contains:

  ```html
  <label>Name <input></label>
  <label>Name <input></label>
  ```

* When I enter "Ann" in the 2nd "Name" textbox
* Then the 2nd "Name" textbox should be "Ann"
* And the first "Name" textbox should be empty

## Rule: Entering fails when it can't be done

### Example: an editable field accepts a value

* Given the page contains:

  ```html
  <input aria-label="Name">
  ```

* When I enter "Ann" in the "Name" textbox
* Then the "Name" textbox should be "Ann"

`@fails`
### Example: no such field

* Given the page contains:

  ```html
  <p>Nothing here</p>
  ```

* When I enter "Ann" in the "Name" textbox

`@fails`
### Example: a disabled field

* Given the page contains:

  ```html
  <input aria-label="Name" disabled>
  ```

* When I enter "Ann" in the "Name" textbox

`@fails`
### Example: a read-only field

* Given the page contains:

  ```html
  <input aria-label="Name" readonly>
  ```

* When I enter "Ann" in the "Name" textbox

### Example: a dropdown accepts one of its options

* Given the page contains:

  ```html
  <label for="c">Color</label>
  <select id="c"><option>Red</option><option>Blue</option></select>
  ```

* When I select "Blue" from the "Color" combobox
* Then the "Color" combobox should be "Blue"

`@fails`
### Example: a dropdown without that option

* Given the page contains:

  ```html
  <label for="c">Color</label>
  <select id="c"><option>Red</option></select>
  ```

* When I select "Blue" from the "Color" combobox
