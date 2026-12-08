# Feature: Several Elements

A sentence can match **several elements**. What happens depends on what it's for: asking whether there are any, asking about or doing something to one of them, or saying where to look. `a`, `an` and `the` make no difference.

- **Words:** `clickable`, `visible`, `hidden`
- **Sources:** none: this is defined by the spec

## Rule: Asking whether there are any needs at least one

### Example: exist, with several

* Given the page contains:

  ```html
  <button>Save</button><button>Save</button>
  ```

* Then the "Save" button should exist

`@fails`
### Example: exist, with several, fails the negative

* Given the page contains:

  ```html
  <button>Save</button><button>Save</button>
  ```

* Then the "Save" button should not exist

### Example: on the page, with several

* Given the page contains:

  ```html
  <button>Save</button><button>Save</button>
  ```

* Then the "Save" button should be on the page

`@fails`
### Example: on the page, with several, fails the negative

* Given the page contains:

  ```html
  <button>Save</button><button>Save</button>
  ```

* Then the "Save" button should not be on the page

### Example: seeing an element, with several

* Given the page contains:

  ```html
  <button>Save</button><button>Save</button>
  ```

* Then I should see the "Save" button

`@fails`
### Example: seeing an element, with several, fails the negative

* Given the page contains:

  ```html
  <button>Save</button><button>Save</button>
  ```

* Then I should not see the "Save" button

### Example: text on the page, with several

* Given the page contains:

  ```html
  <button>Save</button><button>Save</button>
  ```

* Then "Save" should be on the page

`@fails`
### Example: text on the page, with several, fails the negative

* Given the page contains:

  ```html
  <button>Save</button><button>Save</button>
  ```

* Then "Save" should not be on the page

### Example: seeing text, with several

* Given the page contains:

  ```html
  <button>Save</button><button>Save</button>
  ```

* Then I should see "Save"

`@fails`
### Example: seeing text, with several, fails the negative

* Given the page contains:

  ```html
  <button>Save</button><button>Save</button>
  ```

* Then I should not see "Save"

### Example: visible means any of them

* Given the page contains:

  ```html
  <button style="display: none">Save</button><button>Save</button>
  ```

* Then the "Save" button should be visible

### Example: visible means any of them, whichever it is

* Given the page contains:

  ```html
  <button>Save</button><button style="display: none">Save</button>
  ```

* Then the "Save" button should be visible

### Example: not visible means none of them

* Given the page contains:

  ```html
  <button style="display: none">Save</button><button style="display: none">Save</button>
  ```

* Then the "Save" button should not be visible
* And the "Save" button should be hidden

`@fails`
### Example: not visible fails if any is

* Given the page contains:

  ```html
  <button style="display: none">Save</button><button>Save</button>
  ```

* Then the "Save" button should not be visible

`@fails`
### Example: hidden fails if any is visible

* Given the page contains:

  ```html
  <button>Save</button><button style="display: none">Save</button>
  ```

* Then the "Save" button should be hidden

### Example: a hidden one, with another visible

* Given the page contains:

  ```html
  <button style="display: none">Save</button><button>Save</button>
  ```

* Then a hidden "Save" button should exist

### Example: waiting for any

* Given the page contains:

  ```html
  <button>Save</button><button>Save</button>
  ```

* When I wait for the "Save" button to exist
* And I wait for the "Save" button to be visible
* Then the "Save" button should exist

### Example: waiting for none, when there are none

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* When I wait for the "Save" button to not exist
* Then the "Save" button should not exist

`@fails`
### Example: waiting for none fails while any are there

* Given the page contains:

  ```html
  <button>Save</button><button>Save</button>
  ```

* When I wait for the "Save" button to not exist

## Rule: Anything else is about one, and several fail, whichever way it's said

The sentence doesn't say which one it means, so it can't be true or false.

### Example: a property, for one

* Given the page contains:

  ```html
  <button disabled>Save</button>
  ```

* Then the "Save" button should be disabled

`@fails`
### Example: a property, when all of them are

* Given the page contains:

  ```html
  <button disabled>Save</button><button disabled>Save</button>
  ```

* Then the "Save" button should be disabled

`@fails`
### Example: a property, when only one is

* Given the page contains:

  ```html
  <button disabled>Save</button><button>Save</button>
  ```

* Then the "Save" button should be disabled

`@fails`
### Example: a property, negative, when none are

* Given the page contains:

  ```html
  <button>Save</button><button>Save</button>
  ```

* Then the "Save" button should not be disabled

`@fails`
### Example: a property, negative, when only one is

* Given the page contains:

  ```html
  <button>Save</button><button disabled>Save</button>
  ```

* Then the "Save" button should not be disabled

### Example: clickable, for one

* Given the page contains:

  ```html
  <button>Save</button>
  ```

* Then the "Save" button should be clickable

`@fails`
### Example: clickable, when the first is

* Given the page contains:

  ```html
  <button>Save</button><button disabled>Save</button>
  ```

* Then the "Save" button should be clickable

`@fails`
### Example: clickable, when the second is

* Given the page contains:

  ```html
  <button disabled>Save</button><button>Save</button>
  ```

* Then the "Save" button should be clickable

`@fails`
### Example: clickable, negative

* Given the page contains:

  ```html
  <button disabled>Save</button><button>Save</button>
  ```

* Then the "Save" button should not be clickable

### Example: comparing, for one

* Given the page contains:

  ```html
  <button>Save</button>
  ```

* Then the "Save" button should be "Save"

`@fails`
### Example: comparing, with several

* Given the page contains:

  ```html
  <button>Save</button><button>Save</button>
  ```

* Then the "Save" button should be "Save"

`@fails`
### Example: comparing, negative

* Given the page contains:

  ```html
  <button>Save</button><button>Save</button>
  ```

* Then the "Save" button should not be "Stop"

### Example: details, for one

* Given the page contains:

  ```html
  <a href="/x" class="big">Docs</a>
  ```

* Then the "Docs" link should have the "href" attribute
* And the "href" attribute of the "Docs" link should be "/x"
* And the "Docs" link should have the "big" class

`@fails`
### Example: having an attribute, with several

* Given the page contains:

  ```html
  <a href="/x" class="big">Docs</a><a href="/x" class="big">Docs</a>
  ```

* Then the "Docs" link should have the "href" attribute

`@fails`
### Example: an attribute value, with several

* Given the page contains:

  ```html
  <a href="/x" class="big">Docs</a><a href="/x" class="big">Docs</a>
  ```

* Then the "href" attribute of the "Docs" link should be "/x"

`@fails`
### Example: having a class, with several

* Given the page contains:

  ```html
  <a href="/x" class="big">Docs</a><a href="/x" class="big">Docs</a>
  ```

* Then the "Docs" link should have the "big" class

### Example: actions, for one

* Given the page contains:

  ```html
  <button>Save</button><label>Name <input></label><label>Agree <input type="checkbox"></label>
  ```

* When I click the "Save" button
* And I click "Save"
* And I hover over the "Save" button
* And I focus the "Save" button
* And I enter "Ann" in the "Name" textbox
* And I check the "Agree" checkbox
* Then the "Agree" checkbox should be checked

`@fails`
### Example: clicking, with several

* Given the page contains:

  ```html
  <button>Save</button><button>Save</button>
  ```

* When I click the "Save" button

`@fails`
### Example: clicking text, with several

* Given the page contains:

  ```html
  <button>Save</button><button>Save</button>
  ```

* When I click "Save"

`@fails`
### Example: hovering, with several

* Given the page contains:

  ```html
  <button>Save</button><button>Save</button>
  ```

* When I hover over the "Save" button

`@fails`
### Example: focusing, with several

* Given the page contains:

  ```html
  <button>Save</button><button>Save</button>
  ```

* When I focus the "Save" button

`@fails`
### Example: entering, with several

* Given the page contains:

  ```html
  <label>Name <input></label><label>Name <input></label>
  ```

* When I enter "Ann" in the "Name" textbox

`@fails`
### Example: checking, with several

* Given the page contains:

  ```html
  <label>Agree <input type="checkbox"></label><label>Agree <input type="checkbox"></label>
  ```

* When I check the "Agree" checkbox

### Example: a hidden one doesn't count, for an action

* Given the page contains:

  ```html
  <button style="display: none">Save</button><button>Save</button>
  ```

* When I click the "Save" button
* Then the "Save" button should be visible

## Rule: Saying where to look means all of them

### Example: looking at several

* Given the page contains:

  ```html
  <section aria-label="Part">Hello</section><section aria-label="Part"><button>Save</button></section>
  ```

* When I look at the "Part" region
* Then "Hello" should be on the page
* And the "Save" button should be visible
* When I click the "Save" button
* Then the "Save" button should exist

### Example: text in any of them

* Given the page contains:

  ```html
  <section aria-label="Part">Hello</section><section aria-label="Part"><button>Save</button></section>
  ```

* Then "Hello" should be in the "Part" region

`@fails`
### Example: text in any of them fails the negative

* Given the page contains:

  ```html
  <section aria-label="Part">Hello</section><section aria-label="Part"><button>Save</button></section>
  ```

* Then "Hello" should not be in the "Part" region

### Example: an action in any of them

* Given the page contains:

  ```html
  <section aria-label="Part">Hello</section><section aria-label="Part"><button>Save</button></section>
  ```

* When I click the "Save" button in the "Part" region
* Then the "Save" button should exist

`@fails`
### Example: an action still has to find one

* Given the page contains:

  ```html
  <section aria-label="Part"><button>Save</button></section><section aria-label="Part"><button>Save</button></section>
  ```

* When I click the "Save" button in the "Part" region

## Rule: Saying which, or how many, is always fine

### Example: a position

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'first'">Save</button><button onclick="log.textContent = 'second'">Save</button><p id="log"></p>
  ```

* When I click the 2nd "Save" button
* Then I should see "second"

### Example: a position, for a property

* Given the page contains:

  ```html
  <button>Save</button><button disabled>Save</button>
  ```

* Then the 2nd "Save" button should be disabled
* And the first "Save" button should be enabled

### Example: a count

* Given the page contains:

  ```html
  <button>Save</button><button>Save</button>
  ```

* Then 2 "Save" buttons should exist
