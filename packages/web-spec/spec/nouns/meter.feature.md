# Feature: Meter

A **meter** shows a measurement within a known range, like disk space used.

- **ARIA role:** `meter`
- **HTML:** `<meter>`
- **Pattern:** `meter`
- **Sources:** [WAI-ARIA `meter`](https://www.w3.org/TR/wai-aria-1.2/#meter)

## Rule: It is found by its label

### Example: a meter element

* Given the page contains:

  ```html
  <label for="m">Disk</label><meter id="m" value="7" min="0" max="10"></meter>
  ```

* Then the "Disk" meter should be visible

### Example: an element with the role

* Given the page contains:

  ```html
  <div role="meter" aria-label="Disk" aria-valuenow="7">x</div>
  ```

* Then the "Disk" meter should be visible

## Rule: Its value can be compared

### Example: a meter element

* Given the page contains:

  ```html
  <meter aria-label="Disk" value="7" min="0" max="10"></meter>
  ```

* Then the "Disk" meter should be "7"

### Example: an element with the role

* Given the page contains:

  ```html
  <div role="meter" aria-label="Disk" aria-valuenow="7">x</div>
  ```

* Then the "Disk" meter should be "7"

`@fails`
### Example: a wrong value

* Given the page contains:

  ```html
  <meter aria-label="Disk" value="7" min="0" max="10"></meter>
  ```

* Then the "Disk" meter should be "3"
