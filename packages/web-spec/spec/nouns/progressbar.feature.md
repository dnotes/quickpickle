# Feature: Progressbar

A **progressbar** shows how far along a task is.

- **ARIA role:** `progressbar`
- **HTML:** `<progress>`
- **Sources:** [WAI-ARIA `progressbar`](https://www.w3.org/TR/wai-aria-1.2/#progressbar)

## Rule: It is found by its label

### Example: a progress element

* Given the page contains:

  ```html
  <label for="m">Disk</label><progress id="m" value="7" max="10"></progress>
  ```

* Then the "Disk" progressbar should be visible

### Example: an element with the role

* Given the page contains:

  ```html
  <div role="progressbar" aria-label="Disk" aria-valuenow="7">x</div>
  ```

* Then the "Disk" progressbar should be visible

## Rule: Its value can be compared

### Example: a progress element

* Given the page contains:

  ```html
  <progress aria-label="Disk" value="7" max="10"></progress>
  ```

* Then the "Disk" progressbar should be "7"

### Example: an element with the role

* Given the page contains:

  ```html
  <div role="progressbar" aria-label="Disk" aria-valuenow="7">x</div>
  ```

* Then the "Disk" progressbar should be "7"

`@fails`
### Example: a wrong value

* Given the page contains:

  ```html
  <progress aria-label="Disk" value="7" max="10"></progress>
  ```

* Then the "Disk" progressbar should be "3"
