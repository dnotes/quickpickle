# Feature: Type

To **type** is to send keystrokes one at a time, as a person would. Use it to test what happens on each key. To just give a field a value, use `I enter`.

- **Words:** `type`
- **DOM events:** `keydown`, `keypress`, `beforeinput`, `input`, `keyup`
- **Sources:** [UI Events](https://www.w3.org/TR/uievents/#events-keyboard-types)

## Rule: Typing sends each key

### Example: every key fires events

* Given the page contains:

  ```html
  <label>Name <input id="n"></label>
  <p id="log"></p>
  <script>
    for (const type of ['keydown', 'keypress', 'beforeinput', 'input', 'keyup'])
      n.addEventListener(type, () => log.textContent += type + ' ')
  </script>
  ```

* When I type "a" in the "Name" textbox
* Then I should see "keydown keypress beforeinput input keyup"

### Example: each key counts separately

* Given the page contains:

  ```html
  <label>Name <input oninput="log.textContent += 'x'"></label>
  <p id="log"></p>
  ```

* When I type "abc" in the "Name" textbox
* Then I should see "xxx"

### Example: a page reacting as you type

* Given the page contains:

  ```html
  <label>Name <input oninput="log.textContent = this.value.length + ' letters'"></label>
  <p id="log"></p>
  ```

* When I type "Ann" in the "Name" textbox
* Then I should see "3 letters"

## Rule: Typing adds to what's there

### Example: after existing text

* Given the page contains:

  ```html
  <label>Name <input value="Ann"></label>
  ```

* When I type " Lee" for the "Name" textbox
* Then the "Name" textbox should be "Ann Lee"

## Rule: Typing goes wherever the focus is

### Example: no target

* Given the page contains:

  ```html
  <label>Name <input></label>
  <script>document.querySelector('input').focus()</script>
  ```

* When I type "Ann"
* Then the "Name" textbox should be "Ann"

## Rule: Long text has its own form

### Example: into a field

* Given the page contains:

  ```html
  <label>Bio <textarea></textarea></label>
  ```

* When I type the following in the "Bio" textbox:

  ```
  First line
  Second line
  ```

* Then the "Bio" textbox should start with "First line"
* And the "Bio" textbox should end with "Second line"

### Example: wherever the focus is

* Given the page contains:

  ```html
  <label>Bio <textarea></textarea></label>
  <script>document.querySelector('textarea').focus()</script>
  ```

* When I type the following:

  ```
  First line
  Second line
  ```

* Then the "Bio" textbox should end with "Second line"

## Rule: Typing fails when it can't be done

`@fails`
### Example: a disabled field

* Given the page contains:

  ```html
  <label>Name <input disabled></label>
  ```

* When I type "Ann" in the "Name" textbox

`@fails`
### Example: no match

* Given the page contains:

  ```html
  <p>Nothing here</p>
  ```

* When I type "Ann" in the "Name" textbox
