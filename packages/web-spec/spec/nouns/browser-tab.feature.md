# Feature: Browser Tab

A **browser tab** is one of the pages a browser has open. A pop-up counts as one. A tab inside a page is an ordinary element: see Tab.

- **Words:** `open`, `switch`, `close`
- **DOM events:** `visibilitychange`
- **Sources:** [HTML browsing contexts](https://html.spec.whatwg.org/multipage/document-sequences.html)

## Rule: Tabs can be opened and counted

### Example: one to begin with

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* Then 1 browser tab should be open

### Example: opening a new one

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* When I open a new browser tab
* Then 2 browser tabs should be open

### Example: a link that opens one

* Given the page contains:

  ```html
  <a href="/docs" target="_blank">Docs</a>
  ```

* When I click the "Docs" link
* Then 2 browser tabs should be open
* And 1 browser tab should not be open

### Example: a pop-up

* Given the page contains:

  ```html
  <button onclick="window.open('/docs')">Go</button>
  ```

* When I click the "Go" button
* Then 2 browser tabs should be open

`@fails`
### Example: counting wrongly

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* Then 2 browser tabs should be open

## Rule: Later steps happen in the tab you switched to

### Example: by position

* Given the page contains:

  ```html
  <script>document.title = location.pathname</script>
  <a href="/docs" target="_blank">Docs</a>
  <a href="/blog" target="_blank">Blog</a>
  ```

* When I click the "Docs" link
* And I switch to the 2nd browser tab
* Then the url should end with "/docs"
* And the title should be "/docs"

### Example: the last, which is the newest

* Given the page contains:

  ```html
  <script>document.title = location.pathname</script>
  <a href="/docs" target="_blank">Docs</a>
  <a href="/blog" target="_blank">Blog</a>
  ```

* When I click the "Docs" link
* And I click the "Blog" link
* And I switch to the last browser tab
* Then the url should end with "/blog"

### Example: the first

* Given the page contains:

  ```html
  <script>document.title = location.pathname</script>
  <a href="/docs" target="_blank">Docs</a>
  <a href="/blog" target="_blank">Blog</a>
  ```

* When I click the "Docs" link
* And I switch to the last browser tab
* And I switch to the first browser tab
* Then the url should not contain "/docs"

### Example: by title

* Given the page contains:

  ```html
  <script>document.title = location.pathname</script>
  <a href="/docs" target="_blank">Docs</a>
  <a href="/blog" target="_blank">Blog</a>
  ```

* When I click the "Docs" link
* And I click the "Blog" link
* And I switch to the "/docs" browser tab
* Then the url should end with "/docs"

### Example: part of a title, in any case

* Given the page contains:

  ```html
  <script>document.title = location.pathname</script>
  <a href="/docs" target="_blank">Docs</a>
  <a href="/blog" target="_blank">Blog</a>
  ```

* When I click the "Docs" link
* And I switch to the "DOC" browser tab
* Then the url should end with "/docs"

### Example: steps act on that tab

* Given the page contains:

  ```html
  <a href="/docs" target="_blank">Docs</a>
  <button onclick="document.title = 'clicked in ' + location.pathname">Go</button>
  ```

* When I click the "Docs" link
* And I switch to the last browser tab
* And I click the "Go" button
* Then the title should be "clicked in /docs"

### Example: going back to the first tab keeps its page

* Given the page contains:

  ```html
  <script>document.title = location.pathname</script>
  <a href="/docs" target="_blank">Docs</a>
  <a href="/blog" target="_blank">Blog</a>
  ```

* When I click the "Docs" link
* And I switch to the last browser tab
* And I switch to the first browser tab
* Then the "Docs" link should be visible

`@fails`
### Example: no tab in that position

* Given the page contains:

  ```html
  <script>document.title = location.pathname</script>
  <a href="/docs" target="_blank">Docs</a>
  <a href="/blog" target="_blank">Blog</a>
  ```

* When I switch to the 5th browser tab

`@fails`
### Example: no tab with that title

* Given the page contains:

  ```html
  <script>document.title = location.pathname</script>
  <a href="/docs" target="_blank">Docs</a>
  <a href="/blog" target="_blank">Blog</a>
  ```

* When I switch to the "Nope" browser tab

## Rule: A tab can be closed

### Example: closing leaves the previous tab

* Given the page contains:

  ```html
  <script>document.title = location.pathname</script>
  <a href="/docs" target="_blank">Docs</a>
  <a href="/blog" target="_blank">Blog</a>
  ```

* When I click the "Docs" link
* And I switch to the last browser tab
* And I close the browser tab
* Then 1 browser tab should be open
* And the url should not contain "/docs"

### Example: closing moves the later ones up

* Given the page contains:

  ```html
  <script>document.title = location.pathname</script>
  <a href="/docs" target="_blank">Docs</a>
  <a href="/blog" target="_blank">Blog</a>
  ```

* When I click the "Docs" link
* And I click the "Blog" link
* And I switch to the 2nd browser tab
* And I close the browser tab
* And I switch to the 2nd browser tab
* Then the url should end with "/blog"
