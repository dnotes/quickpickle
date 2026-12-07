# Feature: Go

To **go** somewhere is to load a page by its address, as if typing it into the browser. `I reload the page` and `I load the "x" file` are the other ways to load one.

- **Words:** `go`, `load`, `reload`
- **DOM events:** `DOMContentLoaded`, `load`, `pageshow`, `pagehide`, `unload`, `popstate`, `hashchange`, `readystatechange`
- **Sources:** [HTML navigation](https://html.spec.whatwg.org/multipage/browsing-the-web.html)

## Rule: Going somewhere loads a page

### Example: a path, relative to the current address

* Given the page contains:

  ```html
  <script>document.title = location.pathname</script>
  ```

* When I go to "/docs"
* Then the url should end with "/docs"
* And the title should be "/docs"

### Example: the home page

* Given the page contains:

  ```html
  <script>document.title = location.pathname</script>
  ```

* When I go to "/docs"
* And I go to the home page
* Then the title should be "/"

### Example: a place on the page

* Given the page contains:

  ```html
  <p id="log"></p>
  <script>addEventListener('hashchange', () => log.textContent = location.hash)</script>
  ```

* When I go to "#faq"
* Then I should see "#faq"
* And the url should end with "#faq"

### Example: the page is told when it has loaded

* Given the page contains:

  ```html
  <script>
    addEventListener('DOMContentLoaded', () => document.title = 'ready')
    addEventListener('load', () => document.title += ' and loaded')
  </script>
  ```

* Then the title should be "ready and loaded"

## Rule: The browser's back and forward buttons work

### Example: back

* Given the page contains:

  ```html
  <script>document.title = location.pathname</script>
  ```

* When I go to "/one"
* And I go to "/two"
* And I go back
* Then the url should end with "/one"

### Example: forward

* Given the page contains:

  ```html
  <script>document.title = location.pathname</script>
  ```

* When I go to "/one"
* And I go to "/two"
* And I go back
* And I go forward
* Then the url should end with "/two"

### Example: after a link

* Given the page contains:

  ```html
  <script>document.title = location.pathname</script>
  <a href="/docs">Docs</a>
  ```

* When I click the "Docs" link
* And I go back
* Then the url should not contain "/docs"

### Example: the page is told about history

* Given the page contains:

  ```html
  <p id="log"></p>
  <script>
    addEventListener('popstate', () => log.textContent = 'moved')
    history.pushState({}, '', '/one')
  </script>
  ```

* When I go back
* Then I should see "moved"

## Rule: Reloading starts the page again

### Example: it forgets what happened

* Given the page contains:

  ```html
  <label>Name <input></label>
  <script>document.title = 'loaded ' + (sessionStorage.n = +(sessionStorage.n || 0) + 1)</script>
  ```

* When I reload the page
* Then the title should end with "2"

### Example: the address stays

* Given the page contains:

  ```html
  <script>document.title = location.pathname</script>
  ```

* When I go to "/docs"
* And I reload the page
* Then the url should end with "/docs"

## Rule: A local file can be loaded

### Example: by its path, relative to where the tests run

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* When I load the "README.md" file
* Then the url should end with "README.md"

`@fails`
### Example: a file that doesn't exist

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* When I load the "no-such-file.txt" file
