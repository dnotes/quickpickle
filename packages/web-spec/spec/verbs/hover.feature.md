# Feature: Hover

To **hover over** an element is to move the mouse onto it without clicking. For now, the spec assumes everything has a mouse.

- **Words:** `hover`
- **DOM events:** `mouseenter`, `mouseover`, `mousemove`, `mouseleave`, `mouseout`, `pointerenter`, `pointerover`, `pointermove`, `pointerleave`, `pointerout`
- **Sources:** [UI Events](https://www.w3.org/TR/uievents/#events-mouse-types)

## Rule: Hovering moves the mouse onto it

### Example: the page is told

* Given the page contains:

  ```html
  <button onmouseenter="log.textContent = 'entered'">Help</button><p id="log"></p>
  ```

* When I hover over the "Help" button
* Then I should see "entered"

### Example: pointer events too

* Given the page contains:

  ```html
  <button onpointerenter="log.textContent = 'entered'">Help</button><p id="log"></p>
  ```

* When I hover over the "Help" button
* Then I should see "entered"

### Example: CSS responds

* Given the page contains:

  ```html
  <style>p { display: none } button:hover + p { display: block }</style><button>Help</button><p>More info</p>
  ```

* When I hover over the "Help" button
* Then I should see "More info"

### Example: it doesn't click

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'clicked'">Help</button><p id="log"></p>
  ```

* When I hover over the "Help" button
* Then I should not see "clicked"

## Rule: Hovering elsewhere leaves it

### Example: the page is told

* Given the page contains:

  ```html
  <button onmouseleave="log.textContent = 'left'">Help</button><button>Other</button><p id="log"></p>
  ```

* When I hover over the "Help" button
* And I hover over the "Other" button
* Then I should see "left"

## Rule: It fails when it can't be done

`@fails`
### Example: no match

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* When I hover over the "Help" button

`@fails`
### Example: covered by something else

* Given the page contains:

  ```html
  <button>Help</button><div style="position: fixed; inset: 0; background: white"></div>
  ```

* When I hover over the "Help" button

`@fails`
### Example: a hidden element

* Given the page contains:

  ```html
  <button hidden>Help</button>
  ```

* When I hover over the "Help" button
