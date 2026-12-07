# Feature: Disabled

**Disabled** means an element is shown, but can't be used. Its opposite is *enabled*.

- **Words:** `disabled`, `enabled`
- **ARIA state:** `aria-disabled`
- **HTML attribute:** `disabled`
- **CSS:** `:disabled`, `:enabled`
- **Applies to:** form controls, and any element through `aria-disabled`
- **Sources:** [WAI-ARIA `aria-disabled`](https://www.w3.org/TR/wai-aria-1.2/#aria-disabled), [HTML `disabled`](https://html.spec.whatwg.org/multipage/semantics-other.html#concept-element-disabled)

## Rule: Disabled can be declared or inherited

### Example: a button with the disabled attribute

* Given the page contains:

  ```html
  <button disabled>Save</button>
  ```

* Then the "Save" button should be disabled

### Example: an input inside a disabled fieldset

* Given the page contains:

  ```html
  <fieldset disabled>
    <label>Name <input></label>
  </fieldset>
  ```

* Then the "Name" textbox should be disabled

### Example: a custom control with aria-disabled

* Given the page contains:

  ```html
  <div role="button" aria-disabled="true">Save</div>
  ```

* Then the "Save" button should be disabled

### Example: aria-disabled="false" is enabled

* Given the page contains:

  ```html
  <div role="button" aria-disabled="false">Save</div>
  ```

* Then the "Save" button should be enabled

## Rule: Disabled and enabled are opposites

### Example: enabled is not disabled

* Given the page contains:

  ```html
  <button>Save</button>
  ```

* Then the "Save" button should be enabled
* And the "Save" button should not be disabled

### Example: disabled is not enabled

* Given the page contains:

  ```html
  <button disabled>Save</button>
  ```

* Then the "Save" button should be disabled
* And the "Save" button should not be enabled

`@fails`
### Example: an enabled button is not disabled

* Given the page contains:

  ```html
  <button>Save</button>
  ```

* Then the "Save" button should be disabled

`@fails`
### Example: a disabled button is not enabled

* Given the page contains:

  ```html
  <button disabled>Save</button>
  ```

* Then the "Save" button should be enabled

## Rule: A disabled element can't be clicked

An element with `aria-disabled` looks unavailable to a user, so clicking it fails the step too, even though a browser would still
fire the click for it.

### Example: an enabled button can be clicked

* Given the page contains:

  ```html
  <button onclick="document.title = 'clicked'">Save</button>
  ```

* When I click the "Save" button
* Then the title should be "clicked"

`@fails`
### Example: a button with the disabled attribute

* Given the page contains:

  ```html
  <button disabled>Save</button>
  ```

* When I click the "Save" button

`@fails`
### Example: a button with aria-disabled

* Given the page contains:

  ```html
  <div role="button" aria-disabled="true">Save</div>
  ```

* When I click the "Save" button
