# Feature: Clear

To **clear** a field is to remove everything in it.

- **Words:** `clear`
- **Sources:** [HTML forms](https://html.spec.whatwg.org/multipage/forms.html)

## Rule: A field can be emptied

### Example: a textbox

* Given the page contains:

  ```html
  <label>Name <input value="Ann"></label>
  ```

* When I clear the "Name" textbox
* Then the "Name" textbox should be empty

### Example: a textarea

* Given the page contains:

  ```html
  <label>Bio <textarea>Hello</textarea></label>
  ```

* When I clear the "Bio" textbox
* Then the "Bio" textbox should be empty

### Example: an empty field stays empty

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* When I clear the "Name" textbox
* Then the "Name" textbox should be empty

### Example: the page is told

* Given the page contains:

  ```html
  <label>Name <input value="Ann" oninput="log.textContent = 'changed'"></label>
  <p id="log"></p>
  ```

* When I clear the "Name" textbox
* Then I should see "changed"

## Rule: It fails when it can't be done

`@fails`
### Example: a disabled field

* Given the page contains:

  ```html
  <label>Name <input value="Ann" disabled></label>
  ```

* When I clear the "Name" textbox

`@fails`
### Example: a read-only field

* Given the page contains:

  ```html
  <label>Name <input value="Ann" readonly></label>
  ```

* When I clear the "Name" textbox

`@fails`
### Example: something that isn't a field

* Given the page contains:

  ```html
  <button>Name</button>
  ```

* When I clear the "Name" button
