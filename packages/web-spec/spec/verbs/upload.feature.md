# Feature: Upload

To **upload** is to choose a file for a file input. The path is relative to where the tests run.

- **Words:** `upload`
- **Sources:** [HTML file input](https://html.spec.whatwg.org/multipage/input.html#file-upload-state-(type=file))

## Rule: A file can be chosen

### Example: a file input

* Given the page contains:

  ```html
  <label>Resume <input type="file"></label>
  ```

* When I upload "package.json" to the "Resume" input
* Then the "Resume" input should end with "package.json"

### Example: the page is told

* Given the page contains:

  ```html
  <label>Resume <input type="file" onchange="log.textContent = this.files[0].name"></label>
  <p id="log"></p>
  ```

* When I upload "package.json" to the "Resume" input
* Then I should see "package.json"

## Rule: It fails when it can't be done

`@fails`
### Example: a file that doesn't exist

* Given the page contains:

  ```html
  <label>Resume <input type="file"></label>
  ```

* When I upload "no-such-file.txt" to the "Resume" input

`@fails`
### Example: something that isn't a file input

* Given the page contains:

  ```html
  <label>Resume <input></label>
  ```

* When I upload "package.json" to the "Resume" input
