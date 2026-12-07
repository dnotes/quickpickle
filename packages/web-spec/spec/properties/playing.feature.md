# Feature: Playing

**Playing** means media is playing right now. **Paused** means it isn't, and **ended** means it has played to the end.

- **Words:** `playing`, `paused`, `ended`
- **DOM events:** `play`, `playing`, `pause`, `ended`, `canplay`, `canplaythrough`, `durationchange`, `emptied`, `loadeddata`, `loadedmetadata`, `loadstart`, `progress`, `stalled`, `suspend`, `timeupdate`, `waiting`
- **Sources:** [HTML media elements](https://html.spec.whatwg.org/multipage/media.html)

## Rule: Media starts out paused

### Example: nothing has played it

* Given the page contains:

  ```html
  <audio aria-label="Song" src="/long.wav" controls></audio>
  ```

* Then the "Song" audio should be paused
* And the "Song" audio should not be playing
* And the "Song" audio should not be ended

### Example: autoplay, on a muted video

Browsers limit what can play by itself. In Chromium, a muted video autoplays, but audio stays paused even when muted.

* Given the page contains:

  ```html
  <video title="Intro" src="/long.wav" autoplay muted width="100" height="60"></video>
  ```

* Then the "Intro" video should be playing
* And the "Intro" video should not be paused

## Rule: Playing and paused are opposites

### Example: while playing

* Given the page contains:

  ```html
  <audio aria-label="Song" src="/long.wav" controls></audio>
  ```

* When I play the "Song" audio
* Then the "Song" audio should be playing
* And the "Song" audio should not be paused

### Example: after pausing

* Given the page contains:

  ```html
  <audio aria-label="Song" src="/long.wav" controls></audio>
  ```

* When I play the "Song" audio
* And I pause the "Song" audio
* Then the "Song" audio should be paused
* And the "Song" audio should not be playing

### Example: the page is told

* Given the page contains:

  ```html
  <audio aria-label="Song" src="/long.wav" id="a"></audio>
  <p id="log"></p>
  <script>for (const type of ['play', 'pause']) a.addEventListener(type, () => log.textContent += type + ' ')</script>
  ```

* When I play the "Song" audio
* And I pause the "Song" audio
* Then I should see "play pause"

## Rule: Media can end

`@flaky`
### Example: after playing to the end

* Given the page contains:

  ```html
  <audio aria-label="Song" src="/short.wav" controls></audio>
  ```

* When I play the "Song" audio
* Then the "Song" audio should be ended
* And the "Song" audio should not be playing

### Example: the page is told

* Given the page contains:

  ```html
  <audio aria-label="Song" src="/short.wav" onended="log.textContent = 'over'"></audio>
  <p id="log"></p>
  ```

* When I play the "Song" audio
* Then I should see "over"

### Example: looping media doesn't end

* Given the page contains:

  ```html
  <audio aria-label="Song" src="/short.wav" loop></audio>
  ```

* When I play the "Song" audio
* Then the "Song" audio should be playing
* And the "Song" audio should not be ended

## Rule: It fails on anything else

`@fails`
### Example: a heading

* Given the page contains:

  ```html
  <h1>Song</h1>
  ```

* Then the "Song" heading should be playing

`@fails`
### Example: a button

* Given the page contains:

  ```html
  <button>Song</button>
  ```

* Then the "Song" button should be paused

`@fails`
### Example: paused media isn't playing

* Given the page contains:

  ```html
  <audio aria-label="Song" src="/long.wav" controls></audio>
  ```

* Then the "Song" audio should be playing

`@fails`
### Example: playing media isn't paused

* Given the page contains:

  ```html
  <audio aria-label="Song" src="/long.wav" controls></audio>
  ```

* When I play the "Song" audio
* Then the "Song" audio should be paused
