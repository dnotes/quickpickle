# Feature: Link

A **link** is an element that takes a user somewhere, as opposed to a button, which performs an action.

- **ARIA role:** `link`
- **HTML:** `<a>`, `<area>`, `<map>`
- **Pattern:** `link`
- **Sources:** [WAI-ARIA `link`](https://www.w3.org/TR/wai-aria-1.2/#link), [HTML `a`](https://html.spec.whatwg.org/multipage/text-level-semantics.html#the-a-element)

## Rule: An element is a link if it can take you somewhere

### Example: an anchor with an href

* Given the page contains:

  ```html
  <a href="/docs">Docs</a>
  ```

* Then the "Docs" link should be visible

### Example: an anchor without an href is not a link

* Given the page contains:

  ```html
  <a>Docs</a>
  ```

* Then the "Docs" link should not exist

### Example: an element with the link role

* Given the page contains:

  ```html
  <span role="link" tabindex="0">Docs</span>
  ```

* Then the "Docs" link should be visible

### Example: part of an image map

* Given the page contains:

  ```html
  <img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" width="50" height="50" usemap="#m" alt="Map">
  <map name="m"><area shape="rect" coords="0,0,50,50" href="/docs" alt="Docs"></map>
  ```

* Then the "Docs" link should exist

## Rule: A link is found by its name or its text

### Example: its text

* Given the page contains:

  ```html
  <a href="/docs">Read the docs</a>
  ```

* Then the "Read the docs" link should be visible

### Example: part of its text

* Given the page contains:

  ```html
  <a href="/docs">Read the docs</a>
  ```

* Then the "docs" link should be visible

### Example: the alt text of an image inside it

* Given the page contains:

  ```html
  <a href="/"><img alt="Home" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" width="20" height="20"></a>
  ```

* Then the "Home" link should be visible

### Example: an aria-label

* Given the page contains:

  ```html
  <a href="/" aria-label="Home">⌂</a>
  ```

* Then the "Home" link should be visible

## Rule: Clicking a link goes where it points

### Example: another page

* Given the page contains:

  ```html
  <a href="/docs">Docs</a>
  ```

* When I click the "Docs" link
* Then the url should contain "/docs"

### Example: a place on the same page

* Given the page contains:

  ```html
  <a href="#faq">FAQ</a>
  <h2 id="faq" style="margin-top: 5000px">Questions</h2>
  ```

* When I click the "FAQ" link
* Then the url should end with "#faq"
* And the "Questions" heading should be in the viewport

### Example: a link that opens a new tab

* Given the page contains:

  ```html
  <a href="/docs" target="_blank">Docs</a>
  ```

* When I click the "Docs" link
* Then 2 browser tabs should be open

## Rule: A link's details can be checked

### Example: where it points

* Given the page contains:

  ```html
  <a href="/docs/intro">Docs</a>
  ```

* Then the "href" attribute of the "Docs" link should be "/docs/intro"
* And the "href" attribute of the "Docs" link should start with "/docs"

### Example: having an attribute

* Given the page contains:

  ```html
  <a href="/docs" target="_blank">Docs</a>
  ```

* Then the "Docs" link should have the "target" attribute
* And the "Docs" link should not have the "download" attribute

### Example: having a class

* Given the page contains:

  ```html
  <a href="/docs" class="active big">Docs</a>
  ```

* Then the "Docs" link should have the "active" class
* And the "Docs" link should not have the "act" class

`@fails`
### Example: an attribute on another link fails

* Given the page contains:

  ```html
  <a href="/other" target="_blank">Other</a>
  <a href="/docs">Docs</a>
  ```

* Then the "Docs" link should have the "target" attribute

`@fails`
### Example: a different attribute value fails

* Given the page contains:

  ```html
  <a href="/other">Other</a>
  <a href="/docs">Docs</a>
  ```

* Then the "href" attribute of the "Docs" link should be "/other"

`@fails`
### Example: part of a class name fails

* Given the page contains:

  ```html
  <a href="/docs" class="active big">Docs</a>
  ```

* Then the "Docs" link should have the "act" class

### Example: the link to the page you're on

* Given the page contains:

  ```html
  <a href="/" aria-current="page">Home</a>
  <a href="/docs">Docs</a>
  ```

* Then the "Home" link should be current
* And the "Docs" link should not be current

### Example: aria-current="false" is not current

* Given the page contains:

  ```html
  <a href="/" aria-current="false">Home</a>
  ```

* Then the "Home" link should not be current
