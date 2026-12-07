# Feature: Slider

A **slider** lets a user pick a value from a range by moving a handle along a track.

- **ARIA role:** `slider`
- **ARIA properties:** `aria-valuenow`, `aria-valuemin`, `aria-valuemax`, `aria-valuetext`
- **Patterns:** `slider`, `slider-multithumb`
- **Sources:** [WAI-ARIA `slider`](https://www.w3.org/TR/wai-aria-1.2/#slider), [Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/slider/)

## Rule: Range inputs and custom controls are sliders

### Example: a range input

* Given the page contains:

  ```html
  <label>Volume <input type="range"></label>
  ```

* Then the "Volume" slider should be visible

### Example: an element with the slider role

* Given the page contains:

  ```html
  <div role="slider" aria-label="Volume" aria-valuenow="7" tabindex="0">7</div>
  ```

* Then the "Volume" slider should be visible

### Example: two handles are two sliders

* Given the page contains:

  ```html
  <div role="slider" aria-label="Minimum" aria-valuenow="1" tabindex="0">1</div>
  <div role="slider" aria-label="Maximum" aria-valuenow="9" tabindex="0">9</div>
  ```

* Then the "Minimum" slider should be "1"
* And the "Maximum" slider should be "9"

## Rule: Its value can be compared

### Example: a range input

* Given the page contains:

  ```html
  <label>Volume <input type="range" value="7"></label>
  ```

* Then the "Volume" slider should be "7"

### Example: a custom slider uses aria-valuenow

* Given the page contains:

  ```html
  <div role="slider" aria-label="Volume" aria-valuenow="7" tabindex="0">loud</div>
  ```

* Then the "Volume" slider should be "7"

### Example: its limits and label are attributes

* Given the page contains:

  ```html
  <div role="slider" aria-label="Volume" aria-valuenow="7" aria-valuemin="0" aria-valuemax="10" aria-valuetext="Loud" tabindex="0">x</div>
  ```

* Then the "aria-valuemin" attribute of the "Volume" slider should be "0"
* And the "aria-valuemax" attribute of the "Volume" slider should be "10"
* And the "aria-valuetext" attribute of the "Volume" slider should be "Loud"

## Rule: A value can be set

### Example: entering a value

* Given the page contains:

  ```html
  <label>Volume <input type="range"></label>
  ```

* When I enter "7" in the "Volume" slider
* Then the "Volume" slider should be "7"

### Example: with the arrow keys

* Given the page contains:

  ```html
  <label>Volume <input type="range" value="5"></label>
  ```

* When I press ArrowRight in the "Volume" slider
* Then the "Volume" slider should be "6"
