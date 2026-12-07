# Feature: Scroll

To **scroll** is to move the page with the mouse wheel, by a distance or to an element.

- **Words:** `scroll`, `up`, `down`, `left`, `right`
- **DOM events:** `scroll`, `scrollend`, `wheel`
- **Sources:** [CSSOM View](https://www.w3.org/TR/cssom-view-1/)

## Rule: It moves the page

### Example: down a distance

* Given the page contains:

  ```html
  <button style="margin-top: 1500px">Far</button>
  ```

* When I scroll down 5000 pixels
* Then the "Far" button should be in the viewport

### Example: back up

* Given the page contains:

  ```html
  <button>Near</button><div style="height: 8000px"></div>
  ```

* When I scroll down 5000 pixels
* And I scroll up 5000 pixels
* Then the "Near" button should be in the viewport

### Example: right a distance

* Given the page contains:

  ```html
  <button style="margin-left: 5000px">Far</button>
  ```

* When I scroll right 5000 pixels
* Then the "Far" button should be in the viewport

### Example: left again

* Given the page contains:

  ```html
  <button>Near</button><div style="width: 9000px; height: 1px"></div>
  ```

* When I scroll right 5000 pixels
* And I scroll left 5000 pixels
* Then the "Near" button should be in the viewport

### Example: without a distance

* Given the page contains:

  ```html
  <p id="log"></p><div style="height: 8000px"></div><script>addEventListener('scroll', () => log.textContent = 'scrolled')</script>
  ```

* When I scroll down
* And I scroll to the "scrolled" paragraph
* Then I should see "scrolled"

### Example: the page is told about the wheel

* Given the page contains:

  ```html
  <p id="log" style="position: fixed"></p><div style="height: 8000px"></div><script>addEventListener('wheel', () => log.textContent = 'wheeled')</script>
  ```

* When I scroll down 100 pixels
* Then I should see "wheeled"

## Rule: It can go to an element

### Example: far down the page

* Given the page contains:

  ```html
  <button style="margin-top: 5000px">Far</button>
  ```

* When I scroll to the "Far" button
* Then the "Far" button should be in the viewport

`@fails`
### Example: no match

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* When I scroll to the "Far" button
