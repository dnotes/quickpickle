# Feature: Browser

The **browser** is what shows the page. It can be asked what it is, and how big its window should be.

- **Words:** `browser`, `user agent`, `resize`
- **DOM events:** `resize`
- **Sources:** [HTML navigator](https://html.spec.whatwg.org/multipage/system-state.html#the-navigator-object)

## Rule: The browser can say what it is

### Example: the user agent, which every browser starts this way

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* Then the user agent should start with "Mozilla"
* And the user agent should not contain "Netscape"

### Example: the browser

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* Then the browser should not be "Netscape"

`@fails`
### Example: a wrong user agent

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* Then the user agent should contain "Netscape"

`@fails`
### Example: a wrong browser

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* Then the browser should be "Netscape"

## Rule: Its window can be resized

### Example: a size

* Given the page contains:

  ```html
  <p id="log"></p>
  <script>addEventListener('resize', () => log.textContent = innerWidth + ' by ' + innerHeight)</script>
  ```

* Given the browser size is 800 x 600
* Then I should see "800 by 600"

### Example: a size that changes the layout

* Given the page contains:

  ```html
  <style>@media (max-width: 500px) { .wide { display: none } }</style>
  <h1 class="wide">Wide</h1>
  ```

* Given the browser size is 400 x 600
* Then the "Wide" heading should be hidden
* Given the browser size is 800 x 600
* Then the "Wide" heading should be visible

### Example: a size by name

* Given the page contains:

  ```html
  <style>@media (max-width: 799px) { .wide { display: none } }</style>
  <h1 class="wide">Wide</h1>
  ```

* Given the browser size is mobile
* Then the "Wide" heading should be hidden
* Given the browser size is desktop
* Then the "Wide" heading should be visible

`@fails`
### Example: a name the library does not know fails

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* Given the browser size is enormous
