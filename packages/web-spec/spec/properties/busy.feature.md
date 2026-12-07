# Feature: Busy

**Busy** means an element is still updating, so what it shows may not be final.

- **Words:** `busy`
- **ARIA state:** `aria-busy`
- **Sources:** [WAI-ARIA `aria-busy`](https://www.w3.org/TR/wai-aria-1.2/#aria-busy)

## Rule: An element says whether it is busy

### Example: busy

* Given the page contains:

  ```html
  <div role="region" aria-label="Feed" aria-busy="true">x</div>
  ```

* Then the "Feed" region should be busy

### Example: not busy

* Given the page contains:

  ```html
  <div role="region" aria-label="Feed">x</div>
  ```

* Then the "Feed" region should not be busy

### Example: false is not busy

* Given the page contains:

  ```html
  <div role="region" aria-label="Feed" aria-busy="false">x</div>
  ```

* Then the "Feed" region should not be busy

`@flaky`
### Example: finishing

* Given the page contains:

  ```html
  <div id="f" role="region" aria-label="Feed" aria-busy="true">x</div><script>setTimeout(() => f.removeAttribute('aria-busy'), 200)</script>
  ```

* When I wait for the "Feed" region to be busy
* Then the "Feed" region should not be busy

`@fails`
### Example: wrongly busy

* Given the page contains:

  ```html
  <div role="region" aria-label="Feed">x</div>
  ```

* Then the "Feed" region should be busy
