# Feature: Tab

A **tab** is one of a set of labels in a page, each showing its own **tabpanel**, and the set is a **tablist**. A browser's own tabs are different: see Browser Tab.

- **ARIA roles:** `tab`, `tablist`, `tabpanel`
- **Pattern:** `tabs`
- **Sources:** [WAI-ARIA `tab`](https://www.w3.org/TR/wai-aria-1.2/#tab)

## Rule: Tabs are found by their name

### Example: all three parts

* Given the page contains:

  ```html
  <div role="tablist" aria-label="Sections">
    <button role="tab" aria-selected="true" onclick="pick(this, 'a')">One</button>
    <button role="tab" aria-selected="false" onclick="pick(this, 'b')">Two</button>
  </div>
  <div id="a" role="tabpanel" aria-label="One">First</div>
  <div id="b" role="tabpanel" aria-label="Two" hidden>Second</div>
  <script>
    function pick(t, id) {
      document.querySelectorAll('[role=tab]').forEach((x) => x.setAttribute('aria-selected', x === t))
      document.querySelectorAll('[role=tabpanel]').forEach((x) => x.hidden = x.id !== id)
    }
  </script>
  ```

* Then the "Sections" tablist should be visible
* And the "One" tab should be visible
* And the "One" tabpanel should be visible
* And the "One" tab should be in the "Sections" tablist

## Rule: One tab is selected

### Example: to begin with

* Given the page contains:

  ```html
  <div role="tablist" aria-label="Sections">
    <button role="tab" aria-selected="true" onclick="pick(this, 'a')">One</button>
    <button role="tab" aria-selected="false" onclick="pick(this, 'b')">Two</button>
  </div>
  <div id="a" role="tabpanel" aria-label="One">First</div>
  <div id="b" role="tabpanel" aria-label="Two" hidden>Second</div>
  <script>
    function pick(t, id) {
      document.querySelectorAll('[role=tab]').forEach((x) => x.setAttribute('aria-selected', x === t))
      document.querySelectorAll('[role=tabpanel]').forEach((x) => x.hidden = x.id !== id)
    }
  </script>
  ```

* Then the "One" tab should be selected
* And the "Two" tab should be unselected
* And "First" should be on the page
* And the "Two" tabpanel should be hidden

### Example: clicking another

* Given the page contains:

  ```html
  <div role="tablist" aria-label="Sections">
    <button role="tab" aria-selected="true" onclick="pick(this, 'a')">One</button>
    <button role="tab" aria-selected="false" onclick="pick(this, 'b')">Two</button>
  </div>
  <div id="a" role="tabpanel" aria-label="One">First</div>
  <div id="b" role="tabpanel" aria-label="Two" hidden>Second</div>
  <script>
    function pick(t, id) {
      document.querySelectorAll('[role=tab]').forEach((x) => x.setAttribute('aria-selected', x === t))
      document.querySelectorAll('[role=tabpanel]').forEach((x) => x.hidden = x.id !== id)
    }
  </script>
  ```

* When I click the "Two" tab
* Then the "Two" tab should be selected
* And the "One" tab should not be selected
* And the "Two" tabpanel should be visible
* And the "One" tabpanel should be hidden
* And "Second" should be in the "Two" tabpanel
