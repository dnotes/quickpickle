# Feature: Network Request

A **network request** is a page asking a server for something. Steps can check which requests were made and how they were answered. A URL can be a glob or any part of the address.

- **Words:** `GET`, `POST`, `PUT`, `PATCH`, `DELETE`
- **Sources:** [Fetch](https://fetch.spec.whatwg.org/), [HTTP methods](https://www.rfc-editor.org/rfc/rfc9110#name-methods)

## Rule: Requests can be checked

### Example: one was made

* Given the page contains:

  ```html
  <script>fetch('/api/items', { method: 'GET' })</script>
  ```

* Then a request to "/api/items" should have been made

### Example: none was

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* Then a request to "/api/items" should not have been made

### Example: part of the address

* Given the page contains:

  ```html
  <script>fetch('/api/items/5', { method: 'GET' })</script>
  ```

* Then a request to "/items" should have been made

### Example: a glob

* Given the page contains:

  ```html
  <script>fetch('/api/items/5', { method: 'GET' })</script>
  ```

* Then a request to "**/api/*/5" should have been made

### Example: made after a click

* Given the page contains:

  ```html
  <button onclick="fetch('/api/items')">Go</button>
  ```

* When I click the "Go" button
* Then a request to "/api/items" should have been made

### Example: made a moment later

* Given the page contains:

  ```html
  <script>setTimeout(() => fetch('/api/items'), 200)</script>
  ```

* Then a request to "/api/items" should have been made

`@fails`
### Example: a request that wasn't made fails

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* Then a request to "/api/items" should have been made

`@fails`
### Example: a request that was made fails the negative

* Given the page contains:

  ```html
  <script>fetch('/api/items', { method: 'GET' })</script>
  ```

* Then a request to "/api/items" should not have been made

## Rule: A method can be named

### Example: GET

* Given the page contains:

  ```html
  <script>fetch('/api', { method: 'GET' })</script>
  ```

* Then a GET request to "/api" should have been made

### Example: POST

* Given the page contains:

  ```html
  <script>fetch('/api', { method: 'POST' })</script>
  ```

* Then a POST request to "/api" should have been made

### Example: PUT

* Given the page contains:

  ```html
  <script>fetch('/api', { method: 'PUT' })</script>
  ```

* Then a PUT request to "/api" should have been made

### Example: PATCH

* Given the page contains:

  ```html
  <script>fetch('/api', { method: 'PATCH' })</script>
  ```

* Then a PATCH request to "/api" should have been made

### Example: DELETE

* Given the page contains:

  ```html
  <script>fetch('/api', { method: 'DELETE' })</script>
  ```

* Then a DELETE request to "/api" should have been made

### Example: a different method doesn't count

* Given the page contains:

  ```html
  <script>fetch('/api', { method: 'GET' })</script>
  ```

* Then a POST request to "/api" should not have been made

`@fails`
### Example: a different method fails

* Given the page contains:

  ```html
  <script>fetch('/api', { method: 'GET' })</script>
  ```

* Then a POST request to "/api" should have been made

## Rule: Its answer can be checked

### Example: a success

* Given the page contains:

  ```html
  <script>fetch('/api', { method: 'GET' })</script>
  ```

* Then a request to "/api" should have returned 200

### Example: an error

* Given the page contains:

  ```html
  <script>fetch('/status/404', { method: 'GET' })</script>
  ```

* Then a request to "/status/404" should have returned 404
* And a request to "/status/404" should not have returned 200

### Example: with a method

* Given the page contains:

  ```html
  <script>fetch('/status/201', { method: 'POST' })</script>
  ```

* Then a POST request to "/status/201" should have returned 201

`@fails`
### Example: a different answer fails

* Given the page contains:

  ```html
  <script>fetch('/status/404', { method: 'GET' })</script>
  ```

* Then a request to "/status/404" should have returned 200

`@fails`
### Example: a different answer with a method fails

* Given the page contains:

  ```html
  <script>fetch('/status/201', { method: 'POST' })</script>
  ```

* Then a POST request to "/status/201" should have returned 500

`@fails`
### Example: the right answer with a different method fails

* Given the page contains:

  ```html
  <script>fetch('/status/201', { method: 'POST' })</script>
  ```

* Then a GET request to "/status/201" should have returned 201

## Rule: Steps can wait for one

### Example: any request

* Given the page contains:

  ```html
  <script>setTimeout(() => fetch('/api/items'), 200)</script>
  ```

* When I wait for a request to "/api/items"
* Then a request to "/api/items" should have been made

### Example: with a method

* Given the page contains:

  ```html
  <script>setTimeout(() => fetch('/api/items', { method: 'POST' }), 200)</script>
  ```

* When I wait for a POST request to "/api/items"
* Then a POST request to "/api/items" should have been made

`@fails`
### Example: it never comes

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* When I wait for a request to "/api/items"

### Example: a request can be made without finishing

* Given the page contains:

  ```html
  <script>fetch('/never')</script>
  ```

* Then a request to "/never" should have been made

`@fails`
### Example: waiting means waiting for it to finish

* Given the page contains:

  ```html
  <script>fetch('/never')</script>
  ```

* When I wait for a request to "/never"

`@fails`
### Example: with a method, it means the same

* Given the page contains:

  ```html
  <script>fetch('/never')</script>
  ```

* When I wait for a GET request to "/never"

`@fails`
### Example: waiting for a method that was not used

* Given the page contains:

  ```html
  <script>fetch('/api', { method: 'GET' })</script>
  ```

* When I wait for a POST request to "/api"
