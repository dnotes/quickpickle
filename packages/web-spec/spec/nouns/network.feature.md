# Feature: Network

The **network** can be online, offline or slow. It belongs to the browser, so it's set from outside the page. `slow` adds at least half a second to every request.

- **Words:** `online`, `offline`, `slow`
- **DOM events:** `online`, `offline`
- **Sources:** [HTML online state](https://html.spec.whatwg.org/multipage/system-state.html#navigator.online)

## Rule: It starts online

### Example: requests work

* Given the page contains:

  ```html
  <button onclick="fetch('/api').then(() => log.textContent = 'worked', () => log.textContent = 'failed')">Go</button>
  <p id="log"></p>
  ```

* When I click the "Go" button
* Then I should see "worked"

### Example: the page knows

* Given the page contains:

  ```html
  <button onclick="log.textContent = navigator.onLine ? 'is online' : 'is offline'">Go</button>
  <p id="log"></p>
  ```

* When I click the "Go" button
* Then I should see "is online"

## Rule: It can go offline

### Example: the page knows

* Given the page contains:

  ```html
  <button onclick="log.textContent = navigator.onLine ? 'is online' : 'is offline'">Go</button>
  <p id="log"></p>
  ```

* Given the network is offline
* When I click the "Go" button
* Then I should see "is offline"

### Example: requests fail

* Given the page contains:

  ```html
  <button onclick="fetch('/api').then(() => log.textContent = 'worked', () => log.textContent = 'failed')">Go</button>
  <p id="log"></p>
  ```

* Given the network is offline
* When I click the "Go" button
* Then I should see "failed"

### Example: the page is told

* Given the page contains:

  ```html
  <script>addEventListener('offline', () => document.body.append('lost connection'))</script>
  ```

* Given the network is offline
* Then I should see "lost connection"

## Rule: It can come back

### Example: the page knows

* Given the page contains:

  ```html
  <button onclick="log.textContent = navigator.onLine ? 'is online' : 'is offline'">Go</button>
  <p id="log"></p>
  ```

* Given the network is offline
* And the network is online
* When I click the "Go" button
* Then I should see "is online"

### Example: requests work again

* Given the page contains:

  ```html
  <button onclick="fetch('/api').then(() => log.textContent = 'worked', () => log.textContent = 'failed')">Go</button>
  <p id="log"></p>
  ```

* Given the network is offline
* And the network is online
* When I click the "Go" button
* Then I should see "worked"

### Example: the page is told

* Given the page contains:

  ```html
  <script>addEventListener('online', () => document.body.append('back again'))</script>
  ```

* Given the network is offline
* And the network is online
* Then I should see "back again"

## Rule: It can be slow

### Example: requests take longer

* Given the page contains:

  ```html
  <button onclick="const start = Date.now(); fetch('/api').then(() => log.textContent = Date.now() - start >= 500 ? 'took a while' : 'too fast')">Go</button>
  <p id="log"></p>
  ```

* Given the network is slow
* When I click the "Go" button
* Then I should see "took a while"

### Example: requests still work

* Given the page contains:

  ```html
  <button onclick="fetch('/api').then(() => log.textContent = 'worked', () => log.textContent = 'failed')">Go</button>
  <p id="log"></p>
  ```

* Given the network is slow
* When I click the "Go" button
* Then I should see "worked"

### Example: the page thinks it's online

* Given the page contains:

  ```html
  <button onclick="log.textContent = navigator.onLine ? 'is online' : 'is offline'">Go</button>
  <p id="log"></p>
  ```

* Given the network is slow
* When I click the "Go" button
* Then I should see "is online"

### Example: it can stop being slow

* Given the page contains:

  ```html
  <button onclick="const start = Date.now(); fetch('/api').then(() => log.textContent = Date.now() - start < 300 ? 'quick again' : 'still slow')">Go</button>
  <p id="log"></p>
  ```

* Given the network is slow
* And the network is online
* When I click the "Go" button
* Then I should see "quick again"
