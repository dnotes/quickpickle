# Feature: Browser Context

A **browser context** is the separate browser that an actor in a scenario uses: a person, a role or a device. Each has its own cookies, storage, tabs, dialogs and downloads, but they all share the clipboard, because in Chromium the clipboard isn't separate. `I` and `the user` mean the current actor, and only `I am` changes who that is.

- **Words:** `am`, `resize`
- **Sources:** [Playwright isolation](https://playwright.dev/docs/browser-contexts), and otherwise defined by the spec

## Rule: Each browser is separate

### Example: what one browser stores, another can't see

* Given the page contains:

  ```html
  <button onclick="localStorage.who = 'stored'; log.textContent = 'stored'">Save</button><p id="log"></p><script>if (localStorage.who) log.textContent = localStorage.who</script>
  ```

* Given a browser for Bob
* When I click the "Save" button
* And I reload the page
* Then I should see "stored"
* When Bob reloads the page
* Then Bob should not see "stored"

### Example: what happens in one browser stays there

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'clicked'">Go</button><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob clicks the "Go" button
* Then Bob should see "clicked"
* And I should not see "clicked"

### Example: a browser opens where the current one is

* Given the page contains:

  ```html
  <p id="log"></p><a href="#x" onclick="return false">x</a><script>log.textContent = 'at ' + location.pathname</script>
  ```

* When I go to "/docs"
* Given a browser for Bob
* Then Bob should see "at /docs"

### Example: a browser dialog in another browser doesn't stop this one

* Given the page contains:

  ```html
  <button onclick="alert('Hello')">Go</button><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob clicks the "Go" button
* Then I should see the "Go" button
* And the browser alert should not be open
* When Bob accepts the browser alert

## Rule: An actor can be a person, a role or a device, with any article

### Example: a person

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'clicked'">Go</button><p id="log"></p>
  ```

* Given a browser for Alice
* When Alice clicks the "Go" button
* Then Alice should see "clicked"
* And I should not see "clicked"

### Example: a device

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'clicked'">Go</button><p id="log"></p>
  ```

* Given a browser for the laptop
* When the laptop clicks the "Go" button
* Then the laptop should see "clicked"
* And I should not see "clicked"

### Example: a role

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'clicked'">Go</button><p id="log"></p>
  ```

* Given a browser for an admin
* When an admin clicks the "Go" button
* Then an admin should see "clicked"
* And I should not see "clicked"

### Example: the article doesn't change which actor it is

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'clicked'">Go</button><p id="log"></p>
  ```

* Given a browser for an admin
* When the admin clicks the "Go" button
* Then an admin should see "clicked"
* And a admin should see "clicked"

### Example: the user is the current actor

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'clicked'">Go</button><p id="log"></p>
  ```

* Given I am Alice
* When the user clicks the "Go" button
* Then Alice should see "clicked"
* And the user should see "clicked"

### Example: several at once

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'clicked'">Go</button><p id="log"></p>
  ```

* Given the following browsers:
  | Alice |
  | the laptop |
  | an admin |
* When the laptop clicks the "Go" button
* Then the laptop should see "clicked"
* And Alice should not see "clicked"
* And the admin should not see "clicked"

## Rule: A browser has to exist

`@fails`
### Example: checking a browser that doesn't exist fails

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'clicked'">Go</button><p id="log"></p>
  ```

* Then Bob should not see "Secret"

`@fails`
### Example: using a browser that doesn't exist fails

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'clicked'">Go</button><p id="log"></p>
  ```

* When Bob clicks the "Go" button

### Example: saying who you are opens one

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'clicked'">Go</button><p id="log"></p>
  ```

* Given I am Bob
* When I click the "Go" button
* Then Bob should see "clicked"

## Rule: Seeing works across browsers, and fails like any other check

### Example: text

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'clicked'">Go</button><p id="log"></p>
  ```

* Given a browser for Bob
* Then Bob should see "Go"
* And Bob should not see "Stop"

### Example: an element

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'clicked'">Go</button><p id="log"></p>
  ```

* Given a browser for Bob
* Then Bob should see the "Go" button
* And Bob should not see the "Stop" button

`@fails`
### Example: text that is only in my browser fails

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'clicked'">Go</button><p id="log"></p>
  ```

* Given a browser for Bob
* When I click the "Go" button
* Then Bob should see "clicked"

`@fails`
### Example: text that is there fails the negative

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'clicked'">Go</button><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob clicks the "Go" button
* Then Bob should not see "clicked"

`@fails`
### Example: an element that isn't there fails

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'clicked'">Go</button><p id="log"></p>
  ```

* Given a browser for Bob
* Then Bob should see the "Stop" button

`@fails`
### Example: an element that is there fails the negative

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'clicked'">Go</button><p id="log"></p>
  ```

* Given a browser for Bob
* Then Bob should not see the "Go" button

### Example: an element only in another browser

* Given the page contains:

  ```html
  <button onclick="document.body.insertAdjacentHTML('beforeend', '<button>New</button>')">Go</button>
  ```

* Given a browser for Bob
* When Bob clicks the "Go" button
* Then Bob should see the "New" button
* And I should not see the "New" button

`@fails`
### Example: an element only in another browser fails the negative

* Given the page contains:

  ```html
  <button onclick="document.body.insertAdjacentHTML('beforeend', '<button>New</button>')">Go</button>
  ```

* Given a browser for Bob
* When Bob clicks the "Go" button
* Then Bob should not see the "New" button

`@fails`
### Example: an element only in my browser fails

* Given the page contains:

  ```html
  <button onclick="document.body.insertAdjacentHTML('beforeend', '<button>New</button>')">Go</button>
  ```

* Given a browser for Bob
* When I click the "Go" button
* Then Bob should see the "New" button

## Rule: Only saying who you are changes the current actor

### Example: passive checks are about the current actor

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'clicked'">Go</button><p id="log" role="status" aria-label="Log"></p>
  ```

* Given I am Alice
* And a browser for Bob
* When Alice clicks the "Go" button
* Then the "Log" status should be "clicked"

### Example: an Action in another browser doesn't change it

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'clicked'">Go</button><p id="log" role="status" aria-label="Log"></p>
  ```

* Given I am Alice
* And a browser for Bob
* When Bob clicks the "Go" button
* Then the "Log" status should not contain "clicked"

### Example: a check in another browser doesn't change it

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'clicked'">Go</button><p id="log" role="status" aria-label="Log"></p>
  ```

* Given I am Alice
* And a browser for Bob
* When Bob clicks the "Go" button
* Then Bob should see "clicked"
* And the "Log" status should not contain "clicked"

### Example: opening a browser doesn't change it

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'clicked'">Go</button><p id="log" role="status" aria-label="Log"></p>
  ```

* Given I am Alice
* And a browser for Bob
* When I click the "Go" button
* Then the "Log" status should be "clicked"
* And Alice should see "clicked"
* And Bob should not see "clicked"

### Example: saying who you are does

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'clicked'">Go</button><p id="log" role="status" aria-label="Log"></p>
  ```

* Given I am Alice
* When I click the "Go" button
* Given I am Bob
* Then the "Log" status should not contain "clicked"
* And Alice should see "clicked"
* Given I am Alice
* Then the "Log" status should be "clicked"

### Example: a device can be used

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'clicked'">Go</button><p id="log" role="status" aria-label="Log"></p>
  ```

* Given I am using the laptop
* When I click the "Go" button
* Then the laptop should see "clicked"

## Rule: What is so applies to every browser, and what changes applies to one

### Example: the network is, for every browser

* Given the page contains:

  ```html
  <button onclick="log.textContent = navigator.onLine ? 'online' : 'offline'">Check</button><p id="log"></p>
  ```

* Given a browser for Bob
* Given the network is offline
* When I click the "Check" button
* And Bob clicks the "Check" button
* Then I should see "offline"
* And Bob should see "offline"

`@fails`
### Example: the network is, for a browser opened later

* Given the page contains:

  ```html
  <button onclick="log.textContent = navigator.onLine ? 'online' : 'offline'">Check</button><p id="log"></p>
  ```

* Given the network is offline
* And a browser for Bob
* When Bob goes to "/docs"

### Example: going somewhere with the network on

* Given the page contains:

  ```html
  <p id="log"></p><a href="#x" onclick="return false">x</a><script>log.textContent = 'at ' + location.pathname</script>
  ```

* Given a browser for Bob
* When Bob goes to "/docs"
* Then Bob should see "at /docs"

### Example: the network becomes, for the current browser only

* Given the page contains:

  ```html
  <button onclick="log.textContent = navigator.onLine ? 'online' : 'offline'">Check</button><p id="log"></p>
  ```

* Given a browser for Bob
* When the network becomes offline
* And I click the "Check" button
* And Bob clicks the "Check" button
* Then I should see "offline"
* And Bob should see "online"

### Example: the network becomes, for whichever is current

* Given the page contains:

  ```html
  <button onclick="log.textContent = navigator.onLine ? 'online' : 'offline'">Check</button><p id="log"></p>
  ```

* Given a browser for Bob
* Given I am Bob
* When the network becomes offline
* And Bob clicks the "Check" button
* Then Bob should see "offline"

### Example: the browser size is, for every browser

* Given the page contains:

  ```html
  <p id="log"></p><script>addEventListener('resize', () => log.textContent = innerWidth + ' wide')</script><button onclick="log.textContent = innerWidth + ' now'">Check</button>
  ```

* Given a browser for Bob
* Given the browser size is 700 x 600
* When I click the "Check" button
* And Bob clicks the "Check" button
* Then I should see "700 now"
* And Bob should see "700 now"

### Example: the browser size is, for a browser opened later

* Given the page contains:

  ```html
  <p id="log"></p><script>addEventListener('resize', () => log.textContent = innerWidth + ' wide')</script><button onclick="log.textContent = innerWidth + ' now'">Check</button>
  ```

* Given the browser size is 700 x 600
* And a browser for Bob
* When Bob clicks the "Check" button
* Then Bob should see "700 now"

### Example: resizing is for one browser

* Given the page contains:

  ```html
  <p id="log"></p><script>addEventListener('resize', () => log.textContent = innerWidth + ' wide')</script><button onclick="log.textContent = innerWidth + ' now'">Check</button>
  ```

* Given a browser for Bob
* Given the browser size is 700 x 600
* When Bob resizes the browser to 600 x 600
* And I click the "Check" button
* And Bob clicks the "Check" button
* Then I should see "700 now"
* And Bob should see "600 now"

### Example: a browser can be resized by name

* Given the page contains:

  ```html
  <style>@media (max-width: 799px) { .wide { display: none } }</style>
  <h1 class="wide">Wide</h1>
  ```

* Given a browser for Bob
* Given the browser size is mobile
* When Bob resizes the browser to desktop
* Then I should not see "Wide"
* And Bob should see "Wide"

`@fails`
### Example: resizing to a name the library does not know fails

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* When I resize the browser to enormous

### Example: the first browser in first person

* Given the page contains:

  ```html
  <p id="log"></p><script>addEventListener('resize', () => log.textContent = innerWidth + ' wide')</script>
  ```

* When I resize the browser to 700 x 600
* Then I should see "700 wide"

## Rule: Every Action can name its actor

### Example: going to an address

* Given the page contains:

  ```html
  <p id="log"></p><a href="#x" onclick="return false">x</a><script>log.textContent = 'at ' + location.pathname</script>
  ```

* Given a browser for Bob
* When Bob goes to "/docs"
* Then Bob should see "at /docs"
* And I should not see "at /docs"

### Example: going home

* Given the page contains:

  ```html
  <p id="log"></p><a href="#x" onclick="return false">x</a><script>log.textContent = 'at ' + location.pathname</script>
  ```

* Given a browser for Bob
* When Bob goes to "/docs"
* And Bob goes to the home page
* Then Bob should not see "at /docs"

### Example: going back

* Given the page contains:

  ```html
  <p id="log"></p><a href="#x" onclick="return false">x</a><script>log.textContent = 'at ' + location.pathname</script>
  ```

* Given a browser for Bob
* When I go to "/two"
* And Bob goes to "/one"
* And Bob goes to "/three"
* And Bob goes back
* Then Bob should see "at /one"
* And I should not see "at /one"

### Example: going forward

* Given the page contains:

  ```html
  <p id="log"></p><a href="#x" onclick="return false">x</a><script>log.textContent = 'at ' + location.pathname</script>
  ```

* Given a browser for Bob
* When Bob goes to "/one"
* And Bob goes to "/three"
* And Bob goes back
* And Bob goes forward
* Then Bob should see "at /three"
* And I should not see "at /three"

### Example: reloading

* Given the page contains:

  ```html
  <p id="log"></p><script>sessionStorage.n = Number(sessionStorage.n || 0) + 1; log.textContent = 'load ' + sessionStorage.n</script>
  ```

* Given a browser for Bob
* When Bob reloads the page
* Then Bob should see "load 2"
* And I should not see "load 2"

### Example: loading a file

* Given the page contains:

  ```html
  <p id="log"></p><a href="#x" onclick="return false">x</a><script>log.textContent = 'at ' + location.pathname</script>
  ```

* Given a browser for Bob
* When Bob loads the "package.json" file
* Then I should see "at /"

### Example: clicking text

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'done'">Go</button><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob clicks "Go"
* Then Bob should see "done"
* And I should not see "done"

### Example: clicking text in a region

* Given the page contains:

  ```html
  <section aria-label="Intro"><button onclick="log.textContent = 'done'">Go</button></section><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob clicks "Go" in the "Intro" region
* Then Bob should see "done"
* And I should not see "done"

### Example: clicking an element

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'done'">Go</button><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob clicks the "Go" button
* Then Bob should see "done"
* And I should not see "done"

### Example: a kind of click

* Given the page contains:

  ```html
  <button ondblclick="log.textContent = 'done'">Go</button><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob double-clicks the "Go" button
* Then Bob should see "done"
* And I should not see "done"

### Example: clicking by position

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'done'">Go</button><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob clicks the first "Go" button
* Then Bob should see "done"
* And I should not see "done"

### Example: clicking in a region

* Given the page contains:

  ```html
  <section aria-label="Intro"><button onclick="log.textContent = 'done'">Go</button></section><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob clicks the "Go" button in the "Intro" region
* Then Bob should see "done"
* And I should not see "done"

### Example: hovering

* Given the page contains:

  ```html
  <button onmouseenter="log.textContent = 'done'">Go</button><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob hovers over the "Go" button
* Then Bob should see "done"
* And I should not see "done"

### Example: focusing

* Given the page contains:

  ```html
  <button onfocus="log.textContent = 'done'">Go</button><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob focuses the "Go" button
* Then Bob should see "done"
* And I should not see "done"

### Example: blurring

* Given the page contains:

  ```html
  <button onblur="log.textContent = 'done'">Go</button><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob focuses the "Go" button
* And Bob blurs the "Go" button
* Then Bob should see "done"
* And I should not see "done"

### Example: scrolling to something

* Given the page contains:

  ```html
  <div style="height: 8000px"></div><p id="log" style="position: fixed; top: 0"></p><script>addEventListener('scroll', () => log.textContent = 'scrolled')</script><button>Go</button>
  ```

* Given a browser for Bob
* When Bob scrolls to the "Go" button
* Then Bob should see "scrolled"
* And I should not see "scrolled"

### Example: dragging

* Given the page contains:

  ```html
  <div id="box" role="button" aria-label="Box" style="position: fixed; left: 0; top: 0; width: 20px; height: 20px" onmousedown="log.textContent = 'held'"></div>
  <div role="region" aria-label="Zone" style="position: fixed; left: 100px; top: 100px; width: 100px; height: 100px"></div>
  <p id="log" style="position: fixed; top: 300px"></p><script>onmouseup = () => log.textContent = 'let go'</script>
  ```

* Given a browser for Bob
* When Bob drags the "Box" button to the "Zone" region
* Then Bob should see "held"
* And I should not see "held"

### Example: dropping

* Given the page contains:

  ```html
  <div id="box" role="button" aria-label="Box" style="position: fixed; left: 0; top: 0; width: 20px; height: 20px" onmousedown="log.textContent = 'held'"></div>
  <div role="region" aria-label="Zone" style="position: fixed; left: 100px; top: 100px; width: 100px; height: 100px"></div>
  <p id="log" style="position: fixed; top: 300px"></p><script>onmouseup = () => log.textContent = 'let go'</script>
  ```

* Given a browser for Bob
* When Bob drops the "Box" button on the "Zone" region
* Then Bob should see "let go"
* And I should not see "let go"

### Example: dragging to a place

* Given the page contains:

  ```html
  <div id="box" role="button" aria-label="Box" style="position: fixed; left: 0; top: 0; width: 20px; height: 20px" onmousedown="log.textContent = 'held'"></div>
  <div role="region" aria-label="Zone" style="position: fixed; left: 100px; top: 100px; width: 100px; height: 100px"></div>
  <p id="log" style="position: fixed; top: 300px"></p><script>onmouseup = () => log.textContent = 'let go'</script>
  ```

* Given a browser for Bob
* When Bob drags the "Box" button to the top edge of the "Zone" region
* Then Bob should see "held"
* And I should not see "held"

### Example: dragging a distance

* Given the page contains:

  ```html
  <div id="box" role="button" aria-label="Box" style="position: fixed; left: 0; top: 0; width: 20px; height: 20px" onmousedown="log.textContent = 'held'"></div>
  <div role="region" aria-label="Zone" style="position: fixed; left: 100px; top: 100px; width: 100px; height: 100px"></div>
  <p id="log" style="position: fixed; top: 300px"></p><script>onmouseup = () => log.textContent = 'let go'</script>
  ```

* Given a browser for Bob
* When Bob drags the "Box" button 50 pixels right
* Then Bob should see "held"
* And I should not see "held"

### Example: letting go

* Given the page contains:

  ```html
  <div id="box" role="button" aria-label="Box" style="position: fixed; left: 0; top: 0; width: 20px; height: 20px" onmousedown="log.textContent = 'held'"></div>
  <div role="region" aria-label="Zone" style="position: fixed; left: 100px; top: 100px; width: 100px; height: 100px"></div>
  <p id="log" style="position: fixed; top: 300px"></p><script>onmouseup = () => log.textContent = 'let go'</script>
  ```

* Given a browser for Bob
* When Bob drags the "Box" button 50 pixels right
* And Bob drops it
* Then Bob should see "let go"
* And I should not see "let go"

### Example: entering

* Given the page contains:

  ```html
  <label>Name <input oninput="log.textContent = 'got ' + this.value"></label><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob enters "Ann" in the "Name" textbox
* Then Bob should see "got Ann"
* And I should not see "got Ann"

### Example: selecting

* Given the page contains:

  ```html
  <label>Color <select onchange="log.textContent = 'got ' + this.value"><option>Red</option><option>Blue</option></select></label><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob selects "Blue" from the "Color" combobox
* Then Bob should see "got Blue"
* And I should not see "got Blue"

### Example: entering by position

* Given the page contains:

  ```html
  <label>Name <input oninput="log.textContent = 'got ' + this.value"></label><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob enters "Ann" in the first "Name" textbox
* Then Bob should see "got Ann"
* And I should not see "got Ann"

### Example: entering in a region

* Given the page contains:

  ```html
  <section aria-label="Intro"><label>Name <input oninput="log.textContent = 'got ' + this.value"></label><p id="log"></p></section>
  ```

* Given a browser for Bob
* When Bob enters "Ann" in the "Name" textbox in the "Intro" region
* Then Bob should see "got Ann"
* And I should not see "got Ann"

### Example: entering long text

* Given the page contains:

  ```html
  <label>Bio <textarea oninput="log.textContent = 'got ' + this.value"></textarea></label><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob enters the following in the "Bio" textbox:

  ```
  Hello
  ```

* Then Bob should see "got Hello"
* And I should not see "got Hello"

### Example: entering a form

* Given the page contains:

  ```html
  <label>Name <input oninput="log.textContent = 'got ' + this.value"></label><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob enters the following:
  | Name | textbox | Ann |
* Then Bob should see "got Ann"
* And I should not see "got Ann"

### Example: checking

* Given the page contains:

  ```html
  <label>Agree <input type="checkbox" onchange="log.textContent = this.checked ? 'on' : 'off'"></label><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob checks the "Agree" checkbox
* Then Bob should see "on"
* And I should not see "on"

### Example: unchecking

* Given the page contains:

  ```html
  <label>Agree <input type="checkbox" onchange="log.textContent = this.checked ? 'on' : 'off'"></label><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob checks the "Agree" checkbox
* And Bob unchecks the "Agree" checkbox
* Then Bob should see "off"
* And I should not see "off"

### Example: clearing

* Given the page contains:

  ```html
  <label>Name <input oninput="log.textContent = 'got ' + this.value"></label><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob enters "Ann" in the "Name" textbox
* And Bob clears the "Name" textbox
* Then Bob should not see "got Ann"
* And the "Name" textbox should be empty

### Example: uploading

* Given the page contains:

  ```html
  <label>Resume <input type="file" onchange="log.textContent = 'done'"></label><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob uploads "package.json" to the "Resume" input
* Then Bob should see "done"
* And I should not see "done"

### Example: typing wherever the focus is

* Given the page contains:

  ```html
  <label>Name <input oninput="log.textContent = 'got ' + this.value"></label><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob focuses the "Name" textbox
* And Bob types "Ann"
* Then Bob should see "got Ann"
* And I should not see "got Ann"

### Example: typing in a field

* Given the page contains:

  ```html
  <label>Name <input oninput="log.textContent = 'got ' + this.value"></label><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob types "Ann" in the "Name" textbox
* Then Bob should see "got Ann"
* And I should not see "got Ann"

### Example: typing long text

* Given the page contains:

  ```html
  <label>Bio <textarea oninput="log.textContent = 'got ' + this.value"></textarea></label><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob focuses the "Bio" textbox
* And Bob types the following:

  ```
  Hello
  ```

* Then Bob should see "got Hello"
* And I should not see "got Hello"

### Example: typing long text in a field

* Given the page contains:

  ```html
  <label>Bio <textarea oninput="log.textContent = 'got ' + this.value"></textarea></label><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob types the following in the "Bio" textbox:

  ```
  Hello
  ```

* Then Bob should see "got Hello"
* And I should not see "got Hello"

### Example: pressing keys

* Given the page contains:

  ```html
  <label>Name <input onkeydown="log.textContent = 'got ' + event.key"></label><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob focuses the "Name" textbox
* And Bob presses Enter
* Then Bob should see "got Enter"
* And I should not see "got Enter"

### Example: pressing keys in a field

* Given the page contains:

  ```html
  <label>Name <input onkeydown="log.textContent = 'got ' + event.key"></label><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob presses Enter in the "Name" textbox
* Then Bob should see "got Enter"
* And I should not see "got Enter"

### Example: selecting everything

* Given the page contains:

  ```html
  <label>Name <input value="Ann" onselect="log.textContent = 'done'"></label><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob focuses the "Name" textbox
* And Bob selects all
* Then Bob should see "done"
* And I should not see "done"

### Example: selecting everything in a field

* Given the page contains:

  ```html
  <label>Name <input value="Ann" onselect="log.textContent = 'done'"></label><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob selects all in the "Name" textbox
* Then Bob should see "done"
* And I should not see "done"

### Example: copying the selection

* Given the page contains:

  ```html
  <label>Name <input value="Ann" oncopy="log.textContent = 'done'"></label><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob selects all in the "Name" textbox
* And Bob copies the selection
* Then Bob should see "done"
* And I should not see "done"

### Example: cutting the selection

* Given the page contains:

  ```html
  <label>Name <input value="Ann" oncut="log.textContent = 'done'"></label><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob selects all in the "Name" textbox
* And Bob cuts the selection
* Then Bob should see "done"
* And I should not see "done"

### Example: copying from an element

* Given the page contains:

  ```html
  <h1 oncopy="log.textContent = 'done'">Hello</h1><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob copies the text in the "Hello" heading
* Then Bob should see "done"
* And I should not see "done"

### Example: putting text on the clipboard

* Given the page contains:

  ```html
  <label>Name <input onpaste="log.textContent = 'done'"></label><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob copies "Ann" to the clipboard
* And Bob focuses the "Name" textbox
* And Bob pastes from the clipboard
* Then Bob should see "done"
* And I should not see "done"

### Example: pasting wherever the focus is

* Given the page contains:

  ```html
  <label>Name <input onpaste="log.textContent = 'done'"></label><p id="log"></p>
  ```

* Given a browser for Bob
* When I copy "Ann" to the clipboard
* And Bob focuses the "Name" textbox
* And Bob pastes from the clipboard
* Then Bob should see "done"
* And I should not see "done"

### Example: pasting into a field

* Given the page contains:

  ```html
  <label>Name <input onpaste="log.textContent = 'done'"></label><p id="log"></p>
  ```

* Given a browser for Bob
* When I copy "Ann" to the clipboard
* And Bob pastes the clipboard into the "Name" textbox
* Then Bob should see "done"
* And I should not see "done"

### Example: looking at something

* Given the page contains:

  ```html
  <section aria-label="Intro"><button onclick="log.textContent = 'intro'">Go</button></section><section aria-label="Outro"><button onclick="log.textContent = 'outro'">Go</button></section><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob looks at the "Outro" region
* And Bob clicks the "Go" button
* And Bob looks at the full page
* Then Bob should see "outro"
* And I should not see "outro"

### Example: looking at something by position

* Given the page contains:

  ```html
  <section aria-label="Part"><button onclick="log.textContent = 'one'">Go</button></section><section aria-label="Part"><button onclick="log.textContent = 'two'">Go</button></section><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob looks at the 2nd "Part" region
* And Bob clicks the "Go" button
* And Bob looks at the full page
* Then Bob should see "two"
* And I should not see "two"

### Example: looking at the whole page again

* Given the page contains:

  ```html
  <section aria-label="Intro">In</section><p>Out</p>
  ```

* Given a browser for Bob
* When Bob looks at the "Intro" region
* And Bob looks at the full page
* Then Bob should see "Out"

### Example: waiting for a property

* Given the page contains:

  ```html
  <button onclick="document.body.insertAdjacentHTML('beforeend', '<div role=alert>Saved</div>')">Go</button>
  ```

* Given a browser for Bob
* When Bob clicks the "Go" button
* And Bob waits for the "Saved" alert to be visible
* Then Bob should see "Saved"
* And I should not see "Saved"

### Example: waiting for something to exist

* Given the page contains:

  ```html
  <button onclick="document.body.insertAdjacentHTML('beforeend', '<div role=alert>Saved</div>')">Go</button>
  ```

* Given a browser for Bob
* When Bob clicks the "Go" button
* And Bob waits for the "Saved" alert to exist
* Then I should not see "Saved"

### Example: waiting for something to go

* Given the page contains:

  ```html
  <button onclick="document.querySelector('[role=alert]').remove()">Go</button><div role="alert">Saved</div>
  ```

* Given a browser for Bob
* When Bob clicks the "Go" button
* And Bob waits for the "Saved" alert to not exist
* Then I should see "Saved"

### Example: waiting for text

* Given the page contains:

  ```html
  <button onclick="document.body.insertAdjacentHTML('beforeend', '<div role=alert>Saved</div>')">Go</button>
  ```

* Given a browser for Bob
* When Bob clicks the "Go" button
* And Bob waits for "Saved" to be visible
* Then I should not see "Saved"

### Example: waiting for a request

* Given the page contains:

  ```html
  <button onclick="fetch('/api').then(() => log.textContent = 'done')">Go</button><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob clicks the "Go" button
* And Bob waits for a request to "/api"
* Then Bob should see "done"
* And I should not see "done"

### Example: waiting for a request by method

* Given the page contains:

  ```html
  <button onclick="fetch('/api').then(() => log.textContent = 'done')">Go</button><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob clicks the "Go" button
* And Bob waits for a GET request to "/api"
* Then Bob should see "done"
* And I should not see "done"

### Example: waiting a while

* Given the page contains:

  ```html
  <button onclick="log.textContent = performance.now() > 500 ? 'late' : 'early'">Go</button><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob waits 600ms
* And Bob clicks the "Go" button
* Then Bob should see "late"
* And I should not see "late"

### Example: accepting a browser dialog

* Given the page contains:

  ```html
  <button onclick="log.textContent = confirm('Sure?') ? 'yes' : 'no'">Go</button><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob clicks the "Go" button
* And Bob accepts the browser confirm
* Then Bob should see "yes"
* And I should not see "yes"

### Example: dismissing a browser dialog

* Given the page contains:

  ```html
  <button onclick="log.textContent = confirm('Sure?') ? 'yes' : 'no'">Go</button><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob clicks the "Go" button
* And Bob dismisses the browser confirm
* Then Bob should see "no"
* And I should not see "no"

### Example: answering a browser prompt

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'got ' + prompt('Name?')">Go</button><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob clicks the "Go" button
* And Bob enters "Ann" in the browser prompt
* Then Bob should see "got Ann"
* And I should not see "got Ann"

### Example: opening a tab

* Given the page contains:

  ```html
  <a href="/two" target="_blank">Two</a><p id="log"></p><script>document.title = location.pathname === '/two' ? 'Second' : 'First'; log.textContent = 'at ' + location.pathname</script>
  ```

* Given a browser for Bob
* When Bob opens a new browser tab
* Then Bob should not see "at /"
* And I should see "at /"

### Example: switching tab by position

* Given the page contains:

  ```html
  <a href="/two" target="_blank">Two</a><p id="log"></p><script>document.title = location.pathname === '/two' ? 'Second' : 'First'; log.textContent = 'at ' + location.pathname</script>
  ```

* Given a browser for Bob
* When Bob clicks the "Two" link
* And Bob switches to the 2nd browser tab
* Then Bob should see "at /two"
* And I should not see "at /two"

### Example: switching tab by title

* Given the page contains:

  ```html
  <a href="/two" target="_blank">Two</a><p id="log"></p><script>document.title = location.pathname === '/two' ? 'Second' : 'First'; log.textContent = 'at ' + location.pathname</script>
  ```

* Given a browser for Bob
* When Bob clicks the "Two" link
* And Bob switches to the "Second" browser tab
* Then Bob should see "at /two"
* And I should not see "at /two"

### Example: closing a tab

* Given the page contains:

  ```html
  <a href="/two" target="_blank">Two</a><p id="log"></p><script>document.title = location.pathname === '/two' ? 'Second' : 'First'; log.textContent = 'at ' + location.pathname</script>
  ```

* Given a browser for Bob
* When Bob clicks the "Two" link
* And Bob switches to the 2nd browser tab
* And Bob closes the browser tab
* Then Bob should not see "at /two"
* And Bob should see "at /"

### Example: playing

* Given the page contains:

  ```html
  <audio aria-label="Clip" src="/long.wav" onplay="log.textContent = 'done'"></audio><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob plays the "Clip" audio
* Then Bob should see "done"
* And I should not see "done"

### Example: pausing

* Given the page contains:

  ```html
  <audio aria-label="Clip" src="/long.wav" onpause="log.textContent = 'done'"></audio><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob plays the "Clip" audio
* And Bob pauses the "Clip" audio
* Then Bob should see "done"
* And I should not see "done"

### Example: muting

* Given the page contains:

  ```html
  <audio aria-label="Clip" src="/long.wav" onvolumechange="log.textContent = 'done'"></audio><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob mutes the "Clip" audio
* Then Bob should see "done"
* And I should not see "done"

### Example: unmuting

* Given the page contains:

  ```html
  <audio aria-label="Clip" src="/long.wav" muted onvolumechange="log.textContent = 'done'"></audio><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob unmutes the "Clip" audio
* Then Bob should see "done"
* And I should not see "done"

### Example: scrolling

* Given the page contains:

  ```html
  <div style="height: 8000px"></div><p id="log" style="position: fixed; top: 0"></p><script>addEventListener('scroll', () => log.textContent = 'scrolled')</script>
  ```

* Given a browser for Bob
* When Bob scrolls down
* Then Bob should see "scrolled"
* And I should not see "scrolled"

### Example: scrolling a distance

* Given the page contains:

  ```html
  <div style="height: 8000px"></div><p id="log" style="position: fixed; top: 0"></p><script>addEventListener('scroll', () => log.textContent = 'scrolled')</script>
  ```

* Given a browser for Bob
* When Bob scrolls down 100 pixels
* Then Bob should see "scrolled"
* And I should not see "scrolled"

### Example: resizing by size

* Given the page contains:

  ```html
  <p id="log"></p><script>addEventListener('resize', () => log.textContent = innerWidth + ' wide')</script>
  ```

* Given a browser for Bob
* When Bob resizes the browser to 700 x 600
* Then Bob should see "700 wide"
* And I should not see "700 wide"

### Example: resizing by name

* Given the page contains:

  ```html
  <style>@media (max-width: 799px) { .wide { display: none } }</style>
  <h1 class="wide">Wide</h1>
  ```

* Given a browser for Bob
* Given the browser size is mobile
* When Bob resizes the browser to desktop
* Then Bob should see "Wide"
* And I should not see "Wide"

### Example: taking a screenshot

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'done'">Go</button><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob takes a screenshot
* Then Bob should see the "Go" button

### Example: taking a named screenshot

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'done'">Go</button><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob takes a "web-spec-bob" screenshot
* Then Bob should see the "Go" button

### Example: taking a screenshot of an element

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'done'">Go</button><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob takes a screenshot of the "Go" button
* Then Bob should see the "Go" button

### Example: taking a named screenshot of an element

* Given the page contains:

  ```html
  <button onclick="log.textContent = 'done'">Go</button><p id="log"></p>
  ```

* Given a browser for Bob
* When Bob takes a "web-spec-bob-go" screenshot of the "Go" button
* Then Bob should see the "Go" button
