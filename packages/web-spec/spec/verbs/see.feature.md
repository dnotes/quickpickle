# Feature: See

To **see** something is to find it displayed on the page. `I should see "x"` is an exact duplicate of `"x" should be on the page`, kept because it's so familiar.

- **Words:** `see`
- **Sources:** none: this is defined by the spec

## Rule: Text on the page

### Example: I should see

* Given the page contains:

  ```html
  <p>Welcome</p>
  ```

* Then I should see "Welcome"

### Example: should be on the page

* Given the page contains:

  ```html
  <p>Welcome</p>
  ```

* Then "Welcome" should be on the page

### Example: part of the text, in any case

* Given the page contains:

  ```html
  <p>Welcome to the site</p>
  ```

* Then I should see "welcome to"
* And "WELCOME TO" should be on the page

### Example: it's not there

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* Then I should not see "Welcome"
* And "Welcome" should not be on the page

### Example: text that appears late

* Given the page contains:

  ```html
  <script>setTimeout(() => document.body.append("Welcome"), 200)</script>
  ```

* Then I should see "Welcome"

### Example: text in a hidden element doesn't count

* Given the page contains:

  ```html
  <p style="display: none">Welcome</p>
  ```

* Then I should not see "Welcome"
* And "Welcome" should not be on the page

`@fails`
### Example: text that is missing fails

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* Then I should see "Welcome"

`@fails`
### Example: text that is there fails the negative

* Given the page contains:

  ```html
  <p>Welcome</p>
  ```

* Then I should not see "Welcome"

`@fails`
### Example: should be on the page fails the same way

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* Then "Welcome" should be on the page

## Rule: It doesn't promise a person could see it

### Example: off-screen text is on the page

The step can't tell whether a person could really see something, so it passes for text that's off-screen, covered or faded out. `clickable` is closer, for controls.

* Given the page contains:

  ```html
  <p style="position: absolute; left: -9999px">Welcome</p>
  ```

* Then I should see "Welcome"

## Rule: Named elements too

### Example: I should see an element

* Given the page contains:

  ```html
  <div role="alert">Saved</div>
  ```

* Then I should see a "Saved" alert

### Example: an element on the page

* Given the page contains:

  ```html
  <div role="alert">Saved</div>
  ```

* Then a "Saved" alert should be on the page

### Example: an element that isn't there

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* Then I should not see a "Saved" alert
* And a "Saved" alert should not be on the page

### Example: a hidden element doesn't count

* Given the page contains:

  ```html
  <div role="alert" hidden>Saved</div>
  ```

* Then I should not see a "Saved" alert

`@fails`
### Example: another kind of element with that text fails

* Given the page contains:

  ```html
  <a href="/x">Save</a>
  ```

* Then the "Save" button should be on the page

`@fails`
### Example: a hidden element fails

* Given the page contains:

  ```html
  <button style="display: none">Save</button>
  ```

* Then I should see a "Save" button

## Rule: It can look in part of the page

### Example: text in a region

* Given the page contains:

  ```html
  <section aria-label="Intro">Welcome</section>
  <section aria-label="Outro">Goodbye</section>
  ```

* Then "Welcome" should be in the "Intro" region
* And "Welcome" should not be in the "Outro" region

### Example: text on a region

* Given the page contains:

  ```html
  <section aria-label="Intro">Welcome</section>
  ```

* Then "Welcome" should be on the "Intro" region

`@fails`
### Example: text in another region fails

* Given the page contains:

  ```html
  <section aria-label="Intro"><button>Go</button> Welcome</section>
  <section aria-label="Outro">Goodbye</section>
  ```

* Then "Welcome" should be in the "Outro" region

### Example: an element in a region

* Given the page contains:

  ```html
  <section aria-label="Intro"><button>Go</button> Welcome</section>
  <section aria-label="Outro">Goodbye</section>
  ```

* Then the "Go" button should be in the "Intro" region
* And the "Go" button should not be in the "Outro" region

`@fails`
### Example: an element in another region fails

* Given the page contains:

  ```html
  <section aria-label="Intro"><button>Go</button> Welcome</section>
  <section aria-label="Outro">Goodbye</section>
  ```

* Then the "Go" button should be in the "Outro" region
