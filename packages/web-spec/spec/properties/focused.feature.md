# Feature: Focused

**Focused** means this is the element that receives keyboard input. **Unfocused** means it isn't.

- **Words:** `focused`, `unfocused`
- **Sources:** [HTML focus](https://html.spec.whatwg.org/multipage/interaction.html#focus)

## Rule: Only one element has focus

### Example: autofocus

* Given the page contains:

  ```html
  <label>Name <input autofocus></label><button>Go</button>
  ```

* Then the "Name" textbox should be focused
* And the "Go" button should be unfocused

### Example: nothing has focus yet

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* Then the "Name" textbox should be unfocused

### Example: unfocused and not focused mean the same

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* Then the "Name" textbox should not be focused
* And the "Name" textbox should be unfocused

`@fails`
### Example: a field without focus fails

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* Then the "Name" textbox should be focused

`@fails`
### Example: a field with focus fails the opposite

* Given the page contains:

  ```html
  <label>Name <input></label>
  ```

* When I focus the "Name" textbox
* Then the "Name" textbox should be unfocused

`@fails`
### Example: no match

* Given the page contains:

  ```html
  <p>Nothing here</p>
  ```

* Then the "Name" textbox should be unfocused
