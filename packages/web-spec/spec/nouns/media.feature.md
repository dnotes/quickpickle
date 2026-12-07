# Feature: Media

**Video** and **audio** have no ARIA role, so these two words find the elements directly, by their label or title.

- **Words:** `video`, `audio`
- **HTML:** `<video>`, `<audio>`
- **Sources:** [HTML media elements](https://html.spec.whatwg.org/multipage/media.html)

## Rule: Media is found by its label or title

### Example: an audio element with a label

* Given the page contains:

  ```html
  <audio aria-label="Song" src="/short.wav" controls></audio>
  ```

* Then the "Song" audio should exist

### Example: an audio element with a title

* Given the page contains:

  ```html
  <audio title="Song" src="/short.wav"></audio>
  ```

* Then the "Song" audio should exist

### Example: a video element with a label

* Given the page contains:

  ```html
  <video aria-label="Intro" width="100" height="60"></video>
  ```

* Then the "Intro" video should be visible

### Example: a video element with a title

* Given the page contains:

  ```html
  <video title="Intro" width="100" height="60"></video>
  ```

* Then the "Intro" video should be visible

### Example: part of its name, in any case

* Given the page contains:

  ```html
  <video title="Product intro" width="100" height="60"></video>
  ```

* Then the "INTRO" video should be visible

### Example: no such media

* Given the page contains:

  ```html
  <p>Nothing here</p>
  ```

* Then the "Intro" video should not exist
* And the "Song" audio should not exist

## Rule: Video and audio are different words

### Example: audio isn't a video

* Given the page contains:

  ```html
  <audio aria-label="Song" src="/short.wav" controls></audio>
  ```

* Then the "Song" video should not exist

### Example: a video isn't audio

* Given the page contains:

  ```html
  <video title="Intro"></video>
  ```

* Then the "Intro" audio should not exist

## Rule: Audio without controls is not displayed

### Example: with controls

* Given the page contains:

  ```html
  <audio aria-label="Song" src="/short.wav" controls></audio>
  ```

* Then the "Song" audio should be visible

### Example: without controls

* Given the page contains:

  ```html
  <audio aria-label="Song" src="/short.wav"></audio>
  ```

* Then the "Song" audio should be hidden
* And the "Song" audio should exist

## Rule: Its details can be checked

### Example: an attribute

* Given the page contains:

  ```html
  <video title="Intro" src="/long.wav" controls width="100" height="60"></video>
  ```

* Then the "Intro" video should have the "controls" attribute
* And the "src" attribute of the "Intro" video should be "/long.wav"
