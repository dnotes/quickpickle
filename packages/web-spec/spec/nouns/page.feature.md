# Feature: Page

The **page** is the document being shown. Its address, its title and its meta tags aren't elements a user can point to, so they have their own steps.

- **Words:** `url`, `title`
- **HTML:** `<html>`, `<body>`, `<title>`, `<meta>`
- **Sources:** [HTML document metadata](https://html.spec.whatwg.org/multipage/semantics.html#document-metadata)

## Rule: The title can be compared

### Example: all of it

* Given the page contains:

  ```html
  <title>Welcome home</title>
  <meta name="description" content="A site about things">
  <meta property="og:title" content="Things">
  ```

* Then the title should be "Welcome home"

### Example: part of it

* Given the page contains:

  ```html
  <title>Welcome home</title>
  <meta name="description" content="A site about things">
  <meta property="og:title" content="Things">
  ```

* Then the title should contain "come"
* And the title should start with "Welcome"
* And the title should end with "home"

### Example: it can change

* Given the page contains:

  ```html
  <script>setTimeout(() => document.title = 'Changed', 200)</script>
  ```

* Then the title should be "Changed"

### Example: not this one

* Given the page contains:

  ```html
  <title>Welcome home</title>
  <meta name="description" content="A site about things">
  <meta property="og:title" content="Things">
  ```

* Then the title should not contain "Goodbye"

`@fails`
### Example: a wrong title

* Given the page contains:

  ```html
  <title>Welcome home</title>
  <meta name="description" content="A site about things">
  <meta property="og:title" content="Things">
  ```

* Then the title should be "Goodbye"

## Rule: The address can be compared

### Example: where it ends

* Given the page contains:

  ```html
  <a href="/docs/intro">Docs</a>
  ```

* When I click the "Docs" link
* Then the url should end with "/docs/intro"

### Example: part of it

* Given the page contains:

  ```html
  <a href="/docs/intro">Docs</a>
  ```

* When I click the "Docs" link
* Then the url should contain "/docs"

### Example: how it starts

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* Then the url should start with "http"

### Example: not this one

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* Then the url should not contain "/docs"

`@fails`
### Example: a wrong address

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* Then the url should contain "/docs"

### Example: an address from the path, the same way as going there

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* When I go to "/docs/intro?a=1#top"
* Then the url should be "/docs/intro?a=1#top"
* And the url should start with "/docs"
* And the url should not be "/docs"

### Example: the whole address works too

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* When I go to "/docs"
* Then the url should start with "https://"
* And the url should end with "/docs"

`@fails`
### Example: a different path fails

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* When I go to "/docs"
* Then the url should be "/blog"

`@fails`
### Example: part of the path isn't the path

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* When I go to "/docs/intro"
* Then the url should be "/docs"

`@fails`
### Example: a path starts from the beginning

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* When I go to "/docs/intro"
* Then the url should start with "/intro"

## Rule: Meta tags can be compared

### Example: by name

* Given the page contains:

  ```html
  <title>Welcome home</title>
  <meta name="description" content="A site about things">
  <meta property="og:title" content="Things">
  ```

* Then the "description" metatag should be "A site about things"

### Example: by property

* Given the page contains:

  ```html
  <title>Welcome home</title>
  <meta name="description" content="A site about things">
  <meta property="og:title" content="Things">
  ```

* Then the "og:title" metatag should be "Things"

### Example: part of it

* Given the page contains:

  ```html
  <title>Welcome home</title>
  <meta name="description" content="A site about things">
  <meta property="og:title" content="Things">
  ```

* Then the "description" metatag should contain "about"
* And the "description" metatag should start with "A site"
* And the "description" metatag should end with "things"

### Example: not this

* Given the page contains:

  ```html
  <title>Welcome home</title>
  <meta name="description" content="A site about things">
  <meta property="og:title" content="Things">
  ```

* Then the "description" metatag should not contain "Goodbye"

`@fails`
### Example: a wrong value

* Given the page contains:

  ```html
  <title>Welcome home</title>
  <meta name="description" content="A site about things">
  <meta property="og:title" content="Things">
  ```

* Then the "description" metatag should be "Goodbye"

`@fails`
### Example: no such tag

* Given the page contains:

  ```html
  <title>Welcome home</title>
  <meta name="description" content="A site about things">
  <meta property="og:title" content="Things">
  ```

* Then the "keywords" metatag should contain "x"

## Rule: A page can be tested for accessibility

Which rules run is up to the library, and these pages break rules that any such test should have.

### Example: a page with no problems

* Given the page contains:

  ```html
  <!doctype html>
  <html lang="en">
  <head><title>Home</title></head>
  <body><main><h1>Welcome</h1><button>Save</button></main></body>
  </html>
  ```

* Then all accessibility tests should pass

`@fails`
### Example: a button with no name fails

* Given the page contains:

  ```html
  <!doctype html>
  <html lang="en">
  <head><title>Home</title></head>
  <body><main><h1>Welcome</h1><button></button></main></body>
  </html>
  ```

* Then all accessibility tests should pass

`@fails`
### Example: an image with no description fails

* Given the page contains:

  ```html
  <!doctype html>
  <html lang="en">
  <head><title>Home</title></head>
  <body><main><h1>Welcome</h1><img src="/logo.png"></main></body>
  </html>
  ```

* Then all accessibility tests should pass
