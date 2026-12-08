# Feature: Compare

Comparing checks an element's value or text: `be` means all of it, and `contain`, `start with` and `end with` mean part of it. Form controls compare their value, and everything else its text.

- **Words:** `be`, `contain`, `start with`, `end with`
- **Sources:** none: this is defined by the spec

## Rule: Each word checks a different part

### Example: be

* Given the page contains:

  ```html
  <h1>Hello there</h1>
  ```

* Then the "Hello" heading should be "Hello there"

### Example: contain

* Given the page contains:

  ```html
  <h1>Hello there</h1>
  ```

* Then the "Hello" heading should contain "lo th"

### Example: start with

* Given the page contains:

  ```html
  <h1>Hello there</h1>
  ```

* Then the "Hello" heading should start with "Hello"

### Example: end with

* Given the page contains:

  ```html
  <h1>Hello there</h1>
  ```

* Then the "Hello" heading should end with "there"

### Example: negatives

* Given the page contains:

  ```html
  <h1>Hello there</h1>
  ```

* Then the "Hello" heading should not be "Hello"
* And the "Hello" heading should not contain "bye"
* And the "Hello" heading should not start with "there"
* And the "Hello" heading should not end with "Hello"

## Rule: Form controls use their value

### Example: a field

* Given the page contains:

  ```html
  <label>Name <input value="Ann Lee"></label>
  ```

* Then the "Name" textbox should be "Ann Lee"
* And the "Name" textbox should start with "Ann"

### Example: a dropdown

* Given the page contains:

  ```html
  <label for="c">Color</label><select id="c"><option>Red</option></select>
  ```

* Then the "Color" combobox should be "Red"

## Rule: It fails when it doesn't match

`@fails`
### Example: be

* Given the page contains:

  ```html
  <h1>Hello there</h1>
  ```

* Then the "Hello" heading should be "Hello"

`@fails`
### Example: contain

* Given the page contains:

  ```html
  <h1>Hello there</h1>
  ```

* Then the "Hello" heading should contain "bye"

`@fails`
### Example: start with

* Given the page contains:

  ```html
  <h1>Hello there</h1>
  ```

* Then the "Hello" heading should start with "there"

`@fails`
### Example: end with

* Given the page contains:

  ```html
  <h1>Hello there</h1>
  ```

* Then the "Hello" heading should end with "Hello"

`@fails`
### Example: no such element

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* Then the "Hello" heading should not contain "bye"

## Rule: The title can be compared each way

### Example: The title: each way

* Given the page contains:

  ```html
  <title>Hello there</title>
  ```

* Then the title should be "Hello there"
* And the title should contain "lo th"
* And the title should start with "Hello"
* And the title should end with "there"

`@fails`
### Example: The title: "be" means all of it

* Given the page contains:

  ```html
  <title>Hello there</title>
  ```

* Then the title should be "Hello"

`@fails`
### Example: The title: "contain" needs it there

* Given the page contains:

  ```html
  <title>Hello there</title>
  ```

* Then the title should contain "Goodbye"

`@fails`
### Example: The title: "start with" needs it first

* Given the page contains:

  ```html
  <title>Hello there</title>
  ```

* Then the title should start with "there"

`@fails`
### Example: The title: "end with" needs it last

* Given the page contains:

  ```html
  <title>Hello there</title>
  ```

* Then the title should end with "Hello"

## Rule: An attribute can be compared each way

### Example: An attribute: each way

* Given the page contains:

  ```html
  <a href="/x" title="Hello there">Docs</a>
  ```

* Then the "title" attribute of the "Docs" link should be "Hello there"
* And the "title" attribute of the "Docs" link should contain "lo th"
* And the "title" attribute of the "Docs" link should start with "Hello"
* And the "title" attribute of the "Docs" link should end with "there"

`@fails`
### Example: An attribute: "be" means all of it

* Given the page contains:

  ```html
  <a href="/x" title="Hello there">Docs</a>
  ```

* Then the "title" attribute of the "Docs" link should be "Hello"

`@fails`
### Example: An attribute: "contain" needs it there

* Given the page contains:

  ```html
  <a href="/x" title="Hello there">Docs</a>
  ```

* Then the "title" attribute of the "Docs" link should contain "Goodbye"

`@fails`
### Example: An attribute: "start with" needs it first

* Given the page contains:

  ```html
  <a href="/x" title="Hello there">Docs</a>
  ```

* Then the "title" attribute of the "Docs" link should start with "there"

`@fails`
### Example: An attribute: "end with" needs it last

* Given the page contains:

  ```html
  <a href="/x" title="Hello there">Docs</a>
  ```

* Then the "title" attribute of the "Docs" link should end with "Hello"

## Rule: Text by position can be compared each way

### Example: Text by position: each way

* Given the page contains:

  ```html
  <h2>One</h2><h2>Hello there</h2>
  ```

* Then the 2nd "h2" element should be "Hello there"
* And the 2nd "h2" element should contain "lo th"
* And the 2nd "h2" element should start with "Hello"
* And the 2nd "h2" element should end with "there"

`@fails`
### Example: Text by position: "be" means all of it

* Given the page contains:

  ```html
  <h2>One</h2><h2>Hello there</h2>
  ```

* Then the 2nd "h2" element should be "Hello"

`@fails`
### Example: Text by position: "contain" needs it there

* Given the page contains:

  ```html
  <h2>One</h2><h2>Hello there</h2>
  ```

* Then the 2nd "h2" element should contain "Goodbye"

`@fails`
### Example: Text by position: "start with" needs it first

* Given the page contains:

  ```html
  <h2>One</h2><h2>Hello there</h2>
  ```

* Then the 2nd "h2" element should start with "there"

`@fails`
### Example: Text by position: "end with" needs it last

* Given the page contains:

  ```html
  <h2>One</h2><h2>Hello there</h2>
  ```

* Then the 2nd "h2" element should end with "Hello"

## Rule: A metatag can be compared each way

### Example: A metatag: each way

* Given the page contains:

  ```html
  <meta name="description" content="Hello there">
  ```

* Then the "description" metatag should be "Hello there"
* And the "description" metatag should contain "lo th"
* And the "description" metatag should start with "Hello"
* And the "description" metatag should end with "there"

`@fails`
### Example: A metatag: "be" means all of it

* Given the page contains:

  ```html
  <meta name="description" content="Hello there">
  ```

* Then the "description" metatag should be "Hello"

`@fails`
### Example: A metatag: "contain" needs it there

* Given the page contains:

  ```html
  <meta name="description" content="Hello there">
  ```

* Then the "description" metatag should contain "Goodbye"

`@fails`
### Example: A metatag: "start with" needs it first

* Given the page contains:

  ```html
  <meta name="description" content="Hello there">
  ```

* Then the "description" metatag should start with "there"

`@fails`
### Example: A metatag: "end with" needs it last

* Given the page contains:

  ```html
  <meta name="description" content="Hello there">
  ```

* Then the "description" metatag should end with "Hello"

## Rule: The clipboard can be compared each way

### Example: The clipboard: each way

* Given the page contains:

  ```html
  <p>x</p>
  ```

* When I copy "Hello there" to the clipboard
* Then the clipboard should be "Hello there"
* And the clipboard should contain "lo th"
* And the clipboard should start with "Hello"
* And the clipboard should end with "there"

`@fails`
### Example: The clipboard: "be" means all of it

* Given the page contains:

  ```html
  <p>x</p>
  ```

* When I copy "Hello there" to the clipboard
* Then the clipboard should be "Hello"

`@fails`
### Example: The clipboard: "contain" needs it there

* Given the page contains:

  ```html
  <p>x</p>
  ```

* When I copy "Hello there" to the clipboard
* Then the clipboard should contain "Goodbye"

`@fails`
### Example: The clipboard: "start with" needs it first

* Given the page contains:

  ```html
  <p>x</p>
  ```

* When I copy "Hello there" to the clipboard
* Then the clipboard should start with "there"

`@fails`
### Example: The clipboard: "end with" needs it last

* Given the page contains:

  ```html
  <p>x</p>
  ```

* When I copy "Hello there" to the clipboard
* Then the clipboard should end with "Hello"

## Rule: A browser dialog can be compared each way

### Example: A browser dialog: each way

* Given the page contains:

  ```html
  <button onclick="alert('Hello there')">Go</button>
  ```

* When I click the "Go" button
* Then the browser alert should be "Hello there"
* And the browser alert should contain "lo th"
* And the browser alert should start with "Hello"
* And the browser alert should end with "there"
* When I accept the browser alert

`@fails`
### Example: A browser dialog: "be" means all of it

* Given the page contains:

  ```html
  <button onclick="alert('Hello there')">Go</button>
  ```

* When I click the "Go" button
* Then the browser alert should be "Hello"
* When I accept the browser alert

`@fails`
### Example: A browser dialog: "contain" needs it there

* Given the page contains:

  ```html
  <button onclick="alert('Hello there')">Go</button>
  ```

* When I click the "Go" button
* Then the browser alert should contain "Goodbye"
* When I accept the browser alert

`@fails`
### Example: A browser dialog: "start with" needs it first

* Given the page contains:

  ```html
  <button onclick="alert('Hello there')">Go</button>
  ```

* When I click the "Go" button
* Then the browser alert should start with "there"
* When I accept the browser alert

`@fails`
### Example: A browser dialog: "end with" needs it last

* Given the page contains:

  ```html
  <button onclick="alert('Hello there')">Go</button>
  ```

* When I click the "Go" button
* Then the browser alert should end with "Hello"
* When I accept the browser alert

## Rule: A download can be compared each way

### Example: A download: each way

* Given the page contains:

  ```html
  <a href="data:text/plain,Hello%20there" download="note.txt">Get</a>
  ```

* When I click the "Get" link
* Then the downloaded "note.txt" file should be "Hello there"
* And the downloaded "note.txt" file should contain "lo th"
* And the downloaded "note.txt" file should start with "Hello"
* And the downloaded "note.txt" file should end with "there"

`@fails`
### Example: A download: "be" means all of it

* Given the page contains:

  ```html
  <a href="data:text/plain,Hello%20there" download="note.txt">Get</a>
  ```

* When I click the "Get" link
* Then the downloaded "note.txt" file should be "Hello"

`@fails`
### Example: A download: "contain" needs it there

* Given the page contains:

  ```html
  <a href="data:text/plain,Hello%20there" download="note.txt">Get</a>
  ```

* When I click the "Get" link
* Then the downloaded "note.txt" file should contain "Goodbye"

`@fails`
### Example: A download: "start with" needs it first

* Given the page contains:

  ```html
  <a href="data:text/plain,Hello%20there" download="note.txt">Get</a>
  ```

* When I click the "Get" link
* Then the downloaded "note.txt" file should start with "there"

`@fails`
### Example: A download: "end with" needs it last

* Given the page contains:

  ```html
  <a href="data:text/plain,Hello%20there" download="note.txt">Get</a>
  ```

* When I click the "Get" link
* Then the downloaded "note.txt" file should end with "Hello"

## Rule: The user agent and the browser are different things

### Example: each way

* Given the page contains:

  ```html
  <p>x</p>
  ```

* Then the user agent should contain "Mozilla"
* And the user agent should start with "Mozilla"
* And the browser should not contain "Mozilla"

`@fails`
### Example: "be" means all of it

* Given the page contains:

  ```html
  <p>x</p>
  ```

* Then the user agent should be "Mozilla"

`@fails`
### Example: "start with" needs it first

* Given the page contains:

  ```html
  <p>x</p>
  ```

* Then the user agent should start with "zilla"

`@fails`
### Example: "end with" needs it last

* Given the page contains:

  ```html
  <p>x</p>
  ```

* Then the user agent should end with "Mozilla"

`@fails`
### Example: the browser isn't the user agent

* Given the page contains:

  ```html
  <p>x</p>
  ```

* Then the browser should contain "Mozilla"

## Rule: A select with several chosen has all of them

### Example: all of them

* Given the page contains:

  ```html
  <label>Color <select multiple><option selected>Red</option><option>Green</option><option selected>Blue</option></select></label>
  ```

* Then the "Color" listbox should be "Red,Blue"
* And the "Color" listbox should contain "Blue"

`@fails`
### Example: just the first isn't all of them

* Given the page contains:

  ```html
  <label>Color <select multiple><option selected>Red</option><option>Green</option><option selected>Blue</option></select></label>
  ```

* Then the "Color" listbox should be "Red"
