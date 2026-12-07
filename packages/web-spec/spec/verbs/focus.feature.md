# Feature: Focus

To **focus** an element is to make it the one that receives keyboard input. To **blur** it is to take that away.

- **Words:** `focus`, `blur`
- **DOM events:** `focus`, `focusin`, `blur`, `focusout`
- **Sources:** [HTML focus](https://html.spec.whatwg.org/multipage/interaction.html#focus)

## Rule: Focus can be moved to an element

### Example: a field

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* When I focus the "Name" textbox
* Then the "Name" textbox should be focused

### Example: a button

* Given the page contains:

  ```html
  <button>Go</button>
  ```

* When I focus the "Go" button
* Then the "Go" button should be focused

### Example: the page is told

* Given the page contains:

  ```html
  <label>Name <input onfocus="log.textContent += 'focus '" onfocusin="log.textContent += 'focusin '"></label>
  <p id="log"></p>
  ```

* When I focus the "Name" textbox
* Then I should see "focus focusin"

### Example: moving it elsewhere

* Given the page contains:

  ```html
  <label>Name <input></label><button>Go</button>
  ```

* When I focus the "Name" textbox
* And I focus the "Go" button
* Then the "Go" button should be focused
* And the "Name" textbox should be unfocused

## Rule: Focus can be taken away

### Example: blur

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* When I focus the "Name" textbox
* And I blur the "Name" textbox
* Then the "Name" textbox should be unfocused
* And the "Name" textbox should not be focused

### Example: the page is told

* Given the page contains:

  ```html
  <label>Name <input onblur="log.textContent += 'blur '" onfocusout="log.textContent += 'focusout '"></label>
  <p id="log"></p>
  ```

* When I focus the "Name" textbox
* And I blur the "Name" textbox
* Then I should see "blur focusout"

### Example: leaving a changed field fires change

* Given the page contains:

  ```html
  <label>Name <input onchange="log.textContent = 'changed'"></label>
  <p id="log"></p>
  ```

* When I enter "Ann" in the "Name" textbox
* And I blur the "Name" textbox
* Then I should see "changed"

## Rule: Focus fails when it can't be done

`@fails`
### Example: a heading can't take focus

* Given the page contains:

  ```html
  <h1>Title</h1>
  ```

* When I focus the "Title" heading

`@fails`
### Example: a disabled field can't take focus

* Given the page contains:

  ```html
  <label>Name <input disabled></label>
  ```

* When I focus the "Name" textbox

`@fails`
### Example: no match

* Given the page contains:

  ```html
  <p>Nothing here</p>
  ```

* When I blur the "Name" textbox
