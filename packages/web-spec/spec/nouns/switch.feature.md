# Feature: Switch

A **switch** is a control that is on or off, and takes effect straight away, like a light switch.

- **ARIA role:** `switch`
- **Pattern:** `switch`
- **Sources:** [WAI-ARIA `switch`](https://www.w3.org/TR/wai-aria-1.2/#switch), [Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/switch/)

## Rule: Elements with the switch role are switches

### Example: a custom switch

* Given the page contains:

  ```html
  <div role="switch" aria-checked="false" tabindex="0" aria-label="Wi-Fi">off</div>
  ```

* Then the "Wi-Fi" switch should be visible

### Example: a checkbox with the switch role

* Given the page contains:

  ```html
  <label><input type="checkbox" role="switch">Wi-Fi</label>
  ```

* Then the "Wi-Fi" switch should be visible
* And the "Wi-Fi" checkbox should not exist

## Rule: A switch is checked when it is on

### Example: on

* Given the page contains:

  ```html
  <div role="switch" aria-checked="true" tabindex="0" aria-label="Wi-Fi">on</div>
  ```

* Then the "Wi-Fi" switch should be checked

### Example: off

* Given the page contains:

  ```html
  <div role="switch" aria-checked="false" tabindex="0" aria-label="Wi-Fi">off</div>
  ```

* Then the "Wi-Fi" switch should be unchecked

## Rule: A switch can be turned on and off

### Example: on

* Given the page contains:

  ```html
  <div role="switch" aria-checked="false" tabindex="0" aria-label="Wi-Fi"
    onclick="this.setAttribute('aria-checked', this.getAttribute('aria-checked') !== 'true')">x</div>
  ```

* When I check the "Wi-Fi" switch
* Then the "Wi-Fi" switch should be checked

### Example: off

* Given the page contains:

  ```html
  <div role="switch" aria-checked="true" tabindex="0" aria-label="Wi-Fi"
    onclick="this.setAttribute('aria-checked', this.getAttribute('aria-checked') !== 'true')">x</div>
  ```

* When I uncheck the "Wi-Fi" switch
* Then the "Wi-Fi" switch should be unchecked

### Example: by clicking

* Given the page contains:

  ```html
  <div role="switch" aria-checked="false" tabindex="0" aria-label="Wi-Fi"
    onclick="this.setAttribute('aria-checked', this.getAttribute('aria-checked') !== 'true')">x</div>
  ```

* When I click the "Wi-Fi" switch
* Then the "Wi-Fi" switch should be checked
