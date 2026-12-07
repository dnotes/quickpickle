# Feature: Form

A **form** is a set of controls a user fills in and submits.

- **ARIA role:** `form`
- **HTML:** `<form>`
- **DOM events:** `submit`, `reset`, `formdata`
- **Sources:** [WAI-ARIA `form`](https://www.w3.org/TR/wai-aria-1.2/#form), [HTML `form`](https://html.spec.whatwg.org/multipage/forms.html#the-form-element)

## Rule: A form has a name, or a role

### Example: a form with a label

* Given the page contains:

  ```html
  <form aria-label="Billing"><input></form>
  ```

* Then the "Billing" form should be visible

### Example: a form labelled by its heading

* Given the page contains:

  ```html
  <form aria-labelledby="t"><h2 id="t">Billing</h2><input></form>
  ```

* Then the "Billing" form should be visible

### Example: an element with the form role

* Given the page contains:

  ```html
  <div role="form" aria-label="Billing"><input></div>
  ```

* Then the "Billing" form should be visible

## Rule: Things in a form can be picked out

### Example: text

* Given the page contains:

  ```html
  <form aria-label="Billing"><p>Enter your card</p></form>
  ```

* Then "Enter your card" should be in the "Billing" form

### Example: a control

* Given the page contains:

  ```html
  <form aria-label="Billing"><label>Name <input></label></form>
  ```

* Then the "Name" textbox should be in the "Billing" form
* And the "Name" textbox should exist

## Rule: A form is submitted the way a user would

### Example: clicking its button

* Given the page contains:

  ```html
  <form aria-label="Billing" onsubmit="event.preventDefault(); log.textContent = 'sent'"><button>Pay</button></form>
  <p id="log"></p>
  ```

* When I click the "Pay" button
* Then I should see "sent"

### Example: pressing Enter in a field

* Given the page contains:

  ```html
  <form aria-label="Billing" onsubmit="event.preventDefault(); log.textContent = 'sent'"><label>Name <input></label><button>Pay</button></form>
  <p id="log"></p>
  ```

* When I enter "Ann" in the "Name" textbox
* And I press Enter
* Then I should see "sent"

### Example: its values are sent

* Given the page contains:

  ```html
  <form aria-label="Billing" onformdata="log.textContent = event.formData.get('n')" onsubmit="event.preventDefault(); new FormData(this)"><label>Name <input name="n"></label><button>Pay</button></form>
  <p id="log"></p>
  ```

* When I enter "Ann" in the "Name" textbox
* And I click the "Pay" button
* Then I should see "Ann"

### Example: a required field that is empty stops it

* Given the page contains:

  ```html
  <form aria-label="Billing" onsubmit="event.preventDefault(); log.textContent = 'sent'"><label>Name <input required></label><button>Pay</button></form>
  <p id="log"></p>
  ```

* When I click the "Pay" button
* Then I should not see "sent"
* And the "Name" textbox should be invalid

### Example: a reset button

* Given the page contains:

  ```html
  <form aria-label="Billing"><label>Name <input value="Ann"></label><button type="reset">Clear</button></form>
  ```

* When I enter "Bob" in the "Name" textbox
* And I click the "Clear" button
* Then the "Name" textbox should be "Ann"
