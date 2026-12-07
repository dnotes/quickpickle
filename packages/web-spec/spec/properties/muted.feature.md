# Feature: Muted

**Muted** means media's sound is off, whatever its volume, and **unmuted** means it's on.

- **Words:** `muted`, `unmuted`
- **DOM events:** `volumechange`
- **Sources:** [HTML media elements](https://html.spec.whatwg.org/multipage/media.html)

## Rule: Media says whether it is muted

### Example: muted

* Given the page contains:

  ```html
  <audio aria-label="Song" src="/long.wav" muted></audio>
  ```

* Then the "Song" audio should be muted
* And the "Song" audio should not be unmuted

### Example: unmuted

* Given the page contains:

  ```html
  <audio aria-label="Song" src="/long.wav" controls></audio>
  ```

* Then the "Song" audio should be unmuted
* And the "Song" audio should not be muted

### Example: the page is told

* Given the page contains:

  ```html
  <audio aria-label="Song" src="/long.wav" onvolumechange="log.textContent = 'changed'"></audio>
  <p id="log"></p>
  ```

* When I mute the "Song" audio
* Then I should see "changed"

## Rule: It fails on anything else

`@fails`
### Example: a heading

* Given the page contains:

  ```html
  <h1>Song</h1>
  ```

* Then the "Song" heading should be muted

`@fails`
### Example: unmuted media isn't muted

* Given the page contains:

  ```html
  <audio aria-label="Song" src="/long.wav" controls></audio>
  ```

* Then the "Song" audio should be muted

`@fails`
### Example: muted media isn't unmuted

* Given the page contains:

  ```html
  <audio aria-label="Song" src="/long.wav" muted></audio>
  ```

* Then the "Song" audio should be unmuted
