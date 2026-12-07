# Feature: Alert

An **alert** is an important message that appears without moving focus, like a toast. An **alertdialog** is one that needs an answer. The browser's own `alert()` is a different thing: see Browser Dialog.

- **ARIA roles:** `alert`, `alertdialog`
- **Patterns:** `alert`, `alertdialog`
- **Sources:** [WAI-ARIA `alert`](https://www.w3.org/TR/wai-aria-1.2/#alert)

## Rule: An alert is found by its text

### Example: by its text

* Given the page contains:

  ```html
  <div role="alert">Saved!</div>
  ```

* Then the "Saved" alert should be visible
* And a "Saved" alert should be on the page
* And I should see a "Saved" alert

### Example: one that appears later

* Given the page contains:

  ```html
  <button onclick="setTimeout(() => log.innerHTML = '<div role=alert>Saved!</div>', 100)">Go</button><div id="log"></div>
  ```

* When I click the "Go" button
* Then the "Saved" alert should be visible

### Example: its text can be compared

* Given the page contains:

  ```html
  <div role="alert">Saved at noon</div>
  ```

* Then the "Saved" alert should contain "noon"

### Example: no alert

* Given the page contains:

  ```html
  <p>Saved!</p>
  ```

* Then the "Saved" alert should not exist

## Rule: An alertdialog needs an answer

### Example: by its label

* Given the page contains:

  ```html
  <div role="alertdialog" aria-label="Delete?"><button>Yes</button></div>
  ```

* Then the "Delete" alertdialog should be visible
* And the "Yes" button should be in the "Delete" alertdialog

### Example: it can be modal

* Given the page contains:

  ```html
  <div role="alertdialog" aria-modal="true" aria-label="Delete?">x</div>
  ```

* Then the "Delete" alertdialog should be modal
