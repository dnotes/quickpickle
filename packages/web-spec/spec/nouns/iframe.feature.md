# Feature: Iframe

An **iframe** is another page embedded inside a page. The word has no ARIA role, so it finds a frame by its title, and steps then look inside by treating it as a region.

- **Words:** `iframe`
- **HTML:** `<iframe>`
- **Sources:** [HTML `iframe`](https://html.spec.whatwg.org/multipage/iframe-embed-object.html#the-iframe-element)

## Rule: An iframe is found by its title

### Example: a frame with a title

* Given the page contains:

  ```html
  <iframe title="Embed" srcdoc="<button onclick=&quot;document.body.append('clicked')&quot;>Inner</button><label>Name <input></label>"></iframe>
  ```

* Then the "Embed" iframe should be visible
* And the "Embed" iframe should exist

### Example: part of its title, in any case

* Given the page contains:

  ```html
  <iframe title="Video player" srcdoc="x"></iframe>
  ```

* Then the "video" iframe should exist

### Example: no frame with that title

* Given the page contains:

  ```html
  <iframe title="Embed" srcdoc="x"></iframe>
  ```

* Then the "Nope" iframe should not exist

### Example: a hidden frame

* Given the page contains:

  ```html
  <iframe title="Embed" srcdoc="x" hidden></iframe>
  ```

* Then the "Embed" iframe should be hidden
* And the "Embed" iframe should exist

## Rule: Steps can look inside it

### Example: a button inside

* Given the page contains:

  ```html
  <iframe title="Embed" srcdoc="<button onclick=&quot;document.body.append('clicked')&quot;>Inner</button><label>Name <input></label>"></iframe>
  ```

* When I click the "Inner" button in the "Embed" iframe
* Then "clicked" should be in the "Embed" iframe

### Example: looking at it

* Given the page contains:

  ```html
  <iframe title="Embed" srcdoc="<button onclick=&quot;document.body.append('clicked')&quot;>Inner</button><label>Name <input></label>"></iframe>
  ```

* Given I am looking at the "Embed" iframe
* When I click the "Inner" button
* Then "clicked" should be on the page
* And the "Inner" button should be visible

### Example: entering a value

* Given the page contains:

  ```html
  <iframe title="Embed" srcdoc="<button onclick=&quot;document.body.append('clicked')&quot;>Inner</button><label>Name <input></label>"></iframe>
  ```

* When I enter "Ann" in the "Name" textbox in the "Embed" iframe
* Given I am looking at the "Embed" iframe
* Then the "Name" textbox should be "Ann"

### Example: text inside

* Given the page contains:

  ```html
  <iframe title="Embed" srcdoc="Welcome"></iframe>
  ```

* Then "Welcome" should be in the "Embed" iframe

### Example: an element inside

* Given the page contains:

  ```html
  <iframe title="Embed" srcdoc="<h1>Welcome</h1>"></iframe>
  ```

* Then the "Welcome" heading should be in the "Embed" iframe

### Example: looking back at the full page

* Given the page contains:

  ```html
  <h1>Outside</h1>
  <iframe title="Embed" srcdoc="<h1>Inside</h1>"></iframe>
  ```

* Given I am looking at the "Embed" iframe
* Then the "Inside" heading should be visible
* And the "Outside" heading should not exist
* Given I am looking at the full page
* Then the "Outside" heading should be visible
* And the "Inside" heading should not exist

### Example: the same name inside and out

* Given the page contains:

  ```html
  <button onclick="document.title = 'outside'">Go</button>
  <iframe title="Embed" srcdoc="<button onclick=&quot;parent.document.title = 'inside'&quot;>Go</button>"></iframe>
  ```

* When I click the "Go" button in the "Embed" iframe
* Then the title should be "inside"

`@fails`
### Example: a frame that doesn't exist

* Given the page contains:

  ```html
  <iframe title="Embed" srcdoc="<button onclick=&quot;document.body.append('clicked')&quot;>Inner</button><label>Name <input></label>"></iframe>
  ```

* When I click the "Inner" button in the "Nope" iframe
