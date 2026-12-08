# Feature: Drag

To **drag** something is to pick it up and move it, still holding it. To **drop** it is to do the same and let go. To drop something, you have to actually drop it.

- **Words:** `drag`, `drop`
- **DOM events:** `dragstart`, `drag`, `dragenter`, `dragover`, `dragleave`, `drop`, `dragend`
- **Sources:** [HTML drag and drop](https://html.spec.whatwg.org/multipage/dnd.html)

## Rule: Dropping lets go

### Example: on an element

* Given the page contains:

  ```html
  <div role="button" aria-label="Card" draggable="true" style="width: 100px; height: 40px; background: #ccc"
    ondragstart="event.dataTransfer.setData('text', 'x'); log.textContent = 'start'">Card</div>
  <div role="region" aria-label="Zone" style="width: 200px; height: 100px; margin-top: 20px; background: #eee"
    ondragenter="this.dataset.over = 1; log.textContent = 'over'" ondragover="event.preventDefault()"
    ondrop="event.preventDefault(); log.textContent = 'dropped at ' + Math.round(event.offsetX / 200 * 2) + ',' + Math.round(event.offsetY / 100 * 2)">Zone</div>
  <p id="log"></p>
  ```

* When I drop the "Card" button on the "Zone" region
* Then I should see "dropped"

### Example: to and on mean the same

* Given the page contains:

  ```html
  <div role="button" aria-label="Card" draggable="true" style="width: 100px; height: 40px; background: #ccc"
    ondragstart="event.dataTransfer.setData('text', 'x'); log.textContent = 'start'">Card</div>
  <div role="region" aria-label="Zone" style="width: 200px; height: 100px; margin-top: 20px; background: #eee"
    ondragenter="this.dataset.over = 1; log.textContent = 'over'" ondragover="event.preventDefault()"
    ondrop="event.preventDefault(); log.textContent = 'dropped at ' + Math.round(event.offsetX / 200 * 2) + ',' + Math.round(event.offsetY / 100 * 2)">Zone</div>
  <p id="log"></p>
  ```

* When I drop the "Card" button to the "Zone" region
* Then I should see "dropped"

## Rule: Dragging keeps holding

### Example: nothing drops yet

* Given the page contains:

  ```html
  <div role="button" aria-label="Card" draggable="true" style="width: 100px; height: 40px; background: #ccc"
    ondragstart="event.dataTransfer.setData('text', 'x'); log.textContent = 'start'">Card</div>
  <div role="region" aria-label="Zone" style="width: 200px; height: 100px; margin-top: 20px; background: #eee"
    ondragenter="this.dataset.over = 1; log.textContent = 'over'" ondragover="event.preventDefault()"
    ondrop="event.preventDefault(); log.textContent = 'dropped at ' + Math.round(event.offsetX / 200 * 2) + ',' + Math.round(event.offsetY / 100 * 2)">Zone</div>
  <p id="log"></p>
  ```

* When I drag the "Card" button to the "Zone" region
* Then I should see "over"
* And I should not see "dropped"

### Example: until you drop it

* Given the page contains:

  ```html
  <div role="button" aria-label="Card" draggable="true" style="width: 100px; height: 40px; background: #ccc"
    ondragstart="event.dataTransfer.setData('text', 'x'); log.textContent = 'start'">Card</div>
  <div role="region" aria-label="Zone" style="width: 200px; height: 100px; margin-top: 20px; background: #eee"
    ondragenter="this.dataset.over = 1; log.textContent = 'over'" ondragover="event.preventDefault()"
    ondrop="event.preventDefault(); log.textContent = 'dropped at ' + Math.round(event.offsetX / 200 * 2) + ',' + Math.round(event.offsetY / 100 * 2)">Zone</div>
  <p id="log"></p>
  ```

* When I drag the "Card" button to the "Zone" region
* And I drop it
* Then I should see "dropped"

### Example: on and to mean the same

* Given the page contains:

  ```html
  <div role="button" aria-label="Card" draggable="true" style="width: 100px; height: 40px; background: #ccc"
    ondragstart="event.dataTransfer.setData('text', 'x'); log.textContent = 'start'">Card</div>
  <div role="region" aria-label="Zone" style="width: 200px; height: 100px; margin-top: 20px; background: #eee"
    ondragenter="this.dataset.over = 1; log.textContent = 'over'" ondragover="event.preventDefault()"
    ondrop="event.preventDefault(); log.textContent = 'dropped at ' + Math.round(event.offsetX / 200 * 2) + ',' + Math.round(event.offsetY / 100 * 2)">Zone</div>
  <p id="log"></p>
  ```

* When I drag the "Card" button on the "Zone" region
* Then I should see "over"

## Rule: A place on the target can be named

### Example: the center

* Given the page contains:

  ```html
  <div role="button" aria-label="Card" draggable="true" style="width: 100px; height: 40px; background: #ccc"
    ondragstart="event.dataTransfer.setData('text', 'x'); log.textContent = 'start'">Card</div>
  <div role="region" aria-label="Zone" style="width: 200px; height: 100px; margin-top: 20px; background: #eee"
    ondragenter="this.dataset.over = 1; log.textContent = 'over'" ondragover="event.preventDefault()"
    ondrop="event.preventDefault(); log.textContent = 'dropped at ' + Math.round(event.offsetX / 200 * 2) + ',' + Math.round(event.offsetY / 100 * 2)">Zone</div>
  <p id="log"></p>
  ```

* When I drop the "Card" button on the center of the "Zone" region
* Then I should see "dropped at 1,1"

### Example: a corner

* Given the page contains:

  ```html
  <div role="button" aria-label="Card" draggable="true" style="width: 100px; height: 40px; background: #ccc"
    ondragstart="event.dataTransfer.setData('text', 'x'); log.textContent = 'start'">Card</div>
  <div role="region" aria-label="Zone" style="width: 200px; height: 100px; margin-top: 20px; background: #eee"
    ondragenter="this.dataset.over = 1; log.textContent = 'over'" ondragover="event.preventDefault()"
    ondrop="event.preventDefault(); log.textContent = 'dropped at ' + Math.round(event.offsetX / 200 * 2) + ',' + Math.round(event.offsetY / 100 * 2)">Zone</div>
  <p id="log"></p>
  ```

* When I drop the "Card" button on the top left corner of the "Zone" region
* Then I should see "dropped at 0,0"

### Example: the opposite corner

* Given the page contains:

  ```html
  <div role="button" aria-label="Card" draggable="true" style="width: 100px; height: 40px; background: #ccc"
    ondragstart="event.dataTransfer.setData('text', 'x'); log.textContent = 'start'">Card</div>
  <div role="region" aria-label="Zone" style="width: 200px; height: 100px; margin-top: 20px; background: #eee"
    ondragenter="this.dataset.over = 1; log.textContent = 'over'" ondragover="event.preventDefault()"
    ondrop="event.preventDefault(); log.textContent = 'dropped at ' + Math.round(event.offsetX / 200 * 2) + ',' + Math.round(event.offsetY / 100 * 2)">Zone</div>
  <p id="log"></p>
  ```

* When I drop the "Card" button on the bottom right corner of the "Zone" region
* Then I should see "dropped at 2,2"

### Example: an edge

* Given the page contains:

  ```html
  <div role="button" aria-label="Card" draggable="true" style="width: 100px; height: 40px; background: #ccc"
    ondragstart="event.dataTransfer.setData('text', 'x'); log.textContent = 'start'">Card</div>
  <div role="region" aria-label="Zone" style="width: 200px; height: 100px; margin-top: 20px; background: #eee"
    ondragenter="this.dataset.over = 1; log.textContent = 'over'" ondragover="event.preventDefault()"
    ondrop="event.preventDefault(); log.textContent = 'dropped at ' + Math.round(event.offsetX / 200 * 2) + ',' + Math.round(event.offsetY / 100 * 2)">Zone</div>
  <p id="log"></p>
  ```

* When I drop the "Card" button on the right edge of the "Zone" region
* Then I should see "dropped at 2,1"

## Rule: It can move a distance

### Example: in pixels

* Given the page contains:

  ```html
  <div role="button" aria-label="Handle" style="width: 60px; height: 40px; background: #ccc"
    onmousedown="start = event.clientX" onmousemove="if (event.buttons) log.textContent = 'moved ' + (event.clientX - start)">x</div>
  <p id="log"></p><script>let start = 0</script>
  ```

* When I drag the "Handle" button 20 pixels right
* Then I should see "moved 20"

## Rule: It fails when it can't be done

`@fails`
### Example: nothing is being held

* Given the page contains:

  ```html
  <p>Hello</p>
  ```

* When I drop it

`@fails`
### Example: nothing to drag

* Given the page contains:

  ```html
  <div role="region" aria-label="Zone">x</div>
  ```

* When I drop the "Card" button on the "Zone" region

`@fails`
### Example: nowhere to drop it

* Given the page contains:

  ```html
  <div role="button" aria-label="Card">x</div>
  ```

* When I drop the "Card" button on the "Zone" region

## Rule: It goes exactly where it says

### Example: up

* Given the page contains:

  ```html
  <div id="box" role="button" aria-label="Box" style="position: fixed; left: 300px; top: 300px; width: 40px; height: 40px"></div>
  <p id="log"></p><p id="up"></p>
  <script>
    let start
    box.onmousedown = (e) => start = e
    onmousemove = (e) => { if (start) log.textContent = `moved ${e.clientX - start.clientX} ${e.clientY - start.clientY}` }
    onmouseup = () => up.textContent = 'let go'
  </script>
  ```

* When I drag the "Box" button 50 pixels up
* Then I should see "moved 0 -50"
* And I should not see "let go"

### Example: down

* Given the page contains:

  ```html
  <div id="box" role="button" aria-label="Box" style="position: fixed; left: 300px; top: 300px; width: 40px; height: 40px"></div>
  <p id="log"></p><p id="up"></p>
  <script>
    let start
    box.onmousedown = (e) => start = e
    onmousemove = (e) => { if (start) log.textContent = `moved ${e.clientX - start.clientX} ${e.clientY - start.clientY}` }
    onmouseup = () => up.textContent = 'let go'
  </script>
  ```

* When I drag the "Box" button 50 pixels down
* Then I should see "moved 0 50"
* And I should not see "let go"

### Example: left

* Given the page contains:

  ```html
  <div id="box" role="button" aria-label="Box" style="position: fixed; left: 300px; top: 300px; width: 40px; height: 40px"></div>
  <p id="log"></p><p id="up"></p>
  <script>
    let start
    box.onmousedown = (e) => start = e
    onmousemove = (e) => { if (start) log.textContent = `moved ${e.clientX - start.clientX} ${e.clientY - start.clientY}` }
    onmouseup = () => up.textContent = 'let go'
  </script>
  ```

* When I drag the "Box" button 50 pixels left
* Then I should see "moved -50 0"
* And I should not see "let go"

### Example: right

* Given the page contains:

  ```html
  <div id="box" role="button" aria-label="Box" style="position: fixed; left: 300px; top: 300px; width: 40px; height: 40px"></div>
  <p id="log"></p><p id="up"></p>
  <script>
    let start
    box.onmousedown = (e) => start = e
    onmousemove = (e) => { if (start) log.textContent = `moved ${e.clientX - start.clientX} ${e.clientY - start.clientY}` }
    onmouseup = () => up.textContent = 'let go'
  </script>
  ```

* When I drag the "Box" button 50 pixels right
* Then I should see "moved 50 0"
* And I should not see "let go"

### Example: dropping lets go

* Given the page contains:

  ```html
  <div id="box" role="button" aria-label="Box" style="position: fixed; left: 300px; top: 300px; width: 40px; height: 40px"></div>
  <p id="log"></p><p id="up"></p>
  <script>
    let start
    box.onmousedown = (e) => start = e
    onmousemove = (e) => { if (start) log.textContent = `moved ${e.clientX - start.clientX} ${e.clientY - start.clientY}` }
    onmouseup = () => up.textContent = 'let go'
  </script>
  ```

* When I drop the "Box" button 50 pixels right
* Then I should see "moved 50 0"
* And I should see "let go"

### Example: the center

* Given the page contains:

  ```html
  <div id="box" role="button" aria-label="Box" style="position: fixed; left: 0; top: 0; width: 20px; height: 20px"></div>
  <div id="zone" role="region" aria-label="Zone" style="position: fixed; left: 100px; top: 100px; width: 100px; height: 100px"></div>
  <p id="log" style="position: fixed; top: 300px"></p><p id="up" style="position: fixed; top: 350px"></p>
  <script>
    onmousemove = (e) => {
      const r = zone.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top
      log.textContent = `${x < 10 ? 'left' : x > 90 ? 'right' : 'middle'} ${y < 10 ? 'top' : y > 90 ? 'bottom' : 'middle'}`
    }
    onmouseup = () => up.textContent = 'let go'
  </script>
  ```

* When I drop the "Box" button on the center of the "Zone" region
* Then I should see "middle middle"
* And I should see "let go"

### Example: the top edge

* Given the page contains:

  ```html
  <div id="box" role="button" aria-label="Box" style="position: fixed; left: 0; top: 0; width: 20px; height: 20px"></div>
  <div id="zone" role="region" aria-label="Zone" style="position: fixed; left: 100px; top: 100px; width: 100px; height: 100px"></div>
  <p id="log" style="position: fixed; top: 300px"></p><p id="up" style="position: fixed; top: 350px"></p>
  <script>
    onmousemove = (e) => {
      const r = zone.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top
      log.textContent = `${x < 10 ? 'left' : x > 90 ? 'right' : 'middle'} ${y < 10 ? 'top' : y > 90 ? 'bottom' : 'middle'}`
    }
    onmouseup = () => up.textContent = 'let go'
  </script>
  ```

* When I drop the "Box" button on the top edge of the "Zone" region
* Then I should see "middle top"
* And I should see "let go"

### Example: the bottom edge

* Given the page contains:

  ```html
  <div id="box" role="button" aria-label="Box" style="position: fixed; left: 0; top: 0; width: 20px; height: 20px"></div>
  <div id="zone" role="region" aria-label="Zone" style="position: fixed; left: 100px; top: 100px; width: 100px; height: 100px"></div>
  <p id="log" style="position: fixed; top: 300px"></p><p id="up" style="position: fixed; top: 350px"></p>
  <script>
    onmousemove = (e) => {
      const r = zone.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top
      log.textContent = `${x < 10 ? 'left' : x > 90 ? 'right' : 'middle'} ${y < 10 ? 'top' : y > 90 ? 'bottom' : 'middle'}`
    }
    onmouseup = () => up.textContent = 'let go'
  </script>
  ```

* When I drop the "Box" button on the bottom edge of the "Zone" region
* Then I should see "middle bottom"
* And I should see "let go"

### Example: the left edge

* Given the page contains:

  ```html
  <div id="box" role="button" aria-label="Box" style="position: fixed; left: 0; top: 0; width: 20px; height: 20px"></div>
  <div id="zone" role="region" aria-label="Zone" style="position: fixed; left: 100px; top: 100px; width: 100px; height: 100px"></div>
  <p id="log" style="position: fixed; top: 300px"></p><p id="up" style="position: fixed; top: 350px"></p>
  <script>
    onmousemove = (e) => {
      const r = zone.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top
      log.textContent = `${x < 10 ? 'left' : x > 90 ? 'right' : 'middle'} ${y < 10 ? 'top' : y > 90 ? 'bottom' : 'middle'}`
    }
    onmouseup = () => up.textContent = 'let go'
  </script>
  ```

* When I drop the "Box" button on the left edge of the "Zone" region
* Then I should see "left middle"
* And I should see "let go"

### Example: the right edge

* Given the page contains:

  ```html
  <div id="box" role="button" aria-label="Box" style="position: fixed; left: 0; top: 0; width: 20px; height: 20px"></div>
  <div id="zone" role="region" aria-label="Zone" style="position: fixed; left: 100px; top: 100px; width: 100px; height: 100px"></div>
  <p id="log" style="position: fixed; top: 300px"></p><p id="up" style="position: fixed; top: 350px"></p>
  <script>
    onmousemove = (e) => {
      const r = zone.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top
      log.textContent = `${x < 10 ? 'left' : x > 90 ? 'right' : 'middle'} ${y < 10 ? 'top' : y > 90 ? 'bottom' : 'middle'}`
    }
    onmouseup = () => up.textContent = 'let go'
  </script>
  ```

* When I drop the "Box" button on the right edge of the "Zone" region
* Then I should see "right middle"
* And I should see "let go"

### Example: the top left corner

* Given the page contains:

  ```html
  <div id="box" role="button" aria-label="Box" style="position: fixed; left: 0; top: 0; width: 20px; height: 20px"></div>
  <div id="zone" role="region" aria-label="Zone" style="position: fixed; left: 100px; top: 100px; width: 100px; height: 100px"></div>
  <p id="log" style="position: fixed; top: 300px"></p><p id="up" style="position: fixed; top: 350px"></p>
  <script>
    onmousemove = (e) => {
      const r = zone.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top
      log.textContent = `${x < 10 ? 'left' : x > 90 ? 'right' : 'middle'} ${y < 10 ? 'top' : y > 90 ? 'bottom' : 'middle'}`
    }
    onmouseup = () => up.textContent = 'let go'
  </script>
  ```

* When I drop the "Box" button on the top left corner of the "Zone" region
* Then I should see "left top"
* And I should see "let go"

### Example: the top right corner

* Given the page contains:

  ```html
  <div id="box" role="button" aria-label="Box" style="position: fixed; left: 0; top: 0; width: 20px; height: 20px"></div>
  <div id="zone" role="region" aria-label="Zone" style="position: fixed; left: 100px; top: 100px; width: 100px; height: 100px"></div>
  <p id="log" style="position: fixed; top: 300px"></p><p id="up" style="position: fixed; top: 350px"></p>
  <script>
    onmousemove = (e) => {
      const r = zone.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top
      log.textContent = `${x < 10 ? 'left' : x > 90 ? 'right' : 'middle'} ${y < 10 ? 'top' : y > 90 ? 'bottom' : 'middle'}`
    }
    onmouseup = () => up.textContent = 'let go'
  </script>
  ```

* When I drop the "Box" button on the top right corner of the "Zone" region
* Then I should see "right top"
* And I should see "let go"

### Example: the bottom left corner

* Given the page contains:

  ```html
  <div id="box" role="button" aria-label="Box" style="position: fixed; left: 0; top: 0; width: 20px; height: 20px"></div>
  <div id="zone" role="region" aria-label="Zone" style="position: fixed; left: 100px; top: 100px; width: 100px; height: 100px"></div>
  <p id="log" style="position: fixed; top: 300px"></p><p id="up" style="position: fixed; top: 350px"></p>
  <script>
    onmousemove = (e) => {
      const r = zone.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top
      log.textContent = `${x < 10 ? 'left' : x > 90 ? 'right' : 'middle'} ${y < 10 ? 'top' : y > 90 ? 'bottom' : 'middle'}`
    }
    onmouseup = () => up.textContent = 'let go'
  </script>
  ```

* When I drop the "Box" button on the bottom left corner of the "Zone" region
* Then I should see "left bottom"
* And I should see "let go"

### Example: the bottom right corner

* Given the page contains:

  ```html
  <div id="box" role="button" aria-label="Box" style="position: fixed; left: 0; top: 0; width: 20px; height: 20px"></div>
  <div id="zone" role="region" aria-label="Zone" style="position: fixed; left: 100px; top: 100px; width: 100px; height: 100px"></div>
  <p id="log" style="position: fixed; top: 300px"></p><p id="up" style="position: fixed; top: 350px"></p>
  <script>
    onmousemove = (e) => {
      const r = zone.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top
      log.textContent = `${x < 10 ? 'left' : x > 90 ? 'right' : 'middle'} ${y < 10 ? 'top' : y > 90 ? 'bottom' : 'middle'}`
    }
    onmouseup = () => up.textContent = 'let go'
  </script>
  ```

* When I drop the "Box" button on the bottom right corner of the "Zone" region
* Then I should see "right bottom"
* And I should see "let go"

### Example: dragging to a place keeps holding

* Given the page contains:

  ```html
  <div id="box" role="button" aria-label="Box" style="position: fixed; left: 0; top: 0; width: 20px; height: 20px"></div>
  <div id="zone" role="region" aria-label="Zone" style="position: fixed; left: 100px; top: 100px; width: 100px; height: 100px"></div>
  <p id="log" style="position: fixed; top: 300px"></p><p id="up" style="position: fixed; top: 350px"></p>
  <script>
    onmousemove = (e) => {
      const r = zone.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top
      log.textContent = `${x < 10 ? 'left' : x > 90 ? 'right' : 'middle'} ${y < 10 ? 'top' : y > 90 ? 'bottom' : 'middle'}`
    }
    onmouseup = () => up.textContent = 'let go'
  </script>
  ```

* When I drag the "Box" button to the top edge of the "Zone" region
* Then I should see "middle top"
* And I should not see "let go"
