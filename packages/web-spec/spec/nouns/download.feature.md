# Feature: Download

A **download** is a file the browser saves instead of showing. Steps can check that one happened and what it contains, by the name the file was saved under.

- **HTML:** `<a>`
- **Sources:** [HTML downloading resources](https://html.spec.whatwg.org/multipage/links.html#downloading-resources)

## Rule: A download can be checked

### Example: one happened

* Given the page contains:

  ```html
  <a href="data:text/plain,Hello%20there" download="note.txt">Get</a>
  ```

* When I click the "Get" link
* Then the "note.txt" file should have been downloaded
* And the "other.txt" file should not have been downloaded

### Example: none happened

* Given the page contains:

  ```html
  <a href="data:text/plain,Hello%20there" download="note.txt">Get</a>
  ```

* Then the "note.txt" file should not have been downloaded

`@fails`
### Example: one that did not happen fails

* Given the page contains:

  ```html
  <a href="data:text/plain,Hello%20there" download="note.txt">Get</a>
  ```

* Then the "note.txt" file should have been downloaded

`@fails`
### Example: a different name fails

* Given the page contains:

  ```html
  <a href="data:text/plain,Hello%20there" download="note.txt">Get</a>
  ```

* When I click the "Get" link
* Then the "other.txt" file should have been downloaded

`@fails`
### Example: one that did happen fails the negative

* Given the page contains:

  ```html
  <a href="data:text/plain,Hello%20there" download="note.txt">Get</a>
  ```

* When I click the "Get" link
* Then the "note.txt" file should not have been downloaded

## Rule: Its contents can be compared

### Example: its contents

* Given the page contains:

  ```html
  <a href="data:text/plain,Hello%20there" download="note.txt">Get</a>
  ```

* When I click the "Get" link
* Then the downloaded "note.txt" file should be "Hello there"
* And the downloaded "note.txt" file should contain "lo th"
* And the downloaded "note.txt" file should start with "Hello"
* And the downloaded "note.txt" file should end with "there"
* And the downloaded "note.txt" file should not contain "Goodbye"

`@fails`
### Example: different contents fail

* Given the page contains:

  ```html
  <a href="data:text/plain,Hello%20there" download="note.txt">Get</a>
  ```

* When I click the "Get" link
* Then the downloaded "note.txt" file should contain "Goodbye"

`@fails`
### Example: a matching negative fails

* Given the page contains:

  ```html
  <a href="data:text/plain,Hello%20there" download="note.txt">Get</a>
  ```

* When I click the "Get" link
* Then the downloaded "note.txt" file should not contain "Hello"

`@fails`
### Example: a file that was not downloaded fails

* Given the page contains:

  ```html
  <a href="data:text/plain,Hello%20there" download="note.txt">Get</a>
  ```

* Then the downloaded "note.txt" file should contain "Hello"
