# Feature: Play

To **play** or **pause** is to start or stop media, and to **mute** or **unmute** is to turn its sound off or on. These work on the media itself, because the controls a browser draws for it aren't elements a step can click.

- **Words:** `play`, `pause`, `mute`, `unmute`
- **Sources:** [HTML media elements](https://html.spec.whatwg.org/multipage/media.html)

## Rule: Media can be started and stopped

### Example: play

* Given the page contains:

  ```html
  <audio aria-label="Song" src="/long.wav" controls></audio>
  ```

* When I play the "Song" audio
* Then the "Song" audio should be playing

### Example: pause

* Given the page contains:

  ```html
  <audio aria-label="Song" src="/long.wav" controls></audio>
  ```

* When I play the "Song" audio
* And I pause the "Song" audio
* Then the "Song" audio should be paused

### Example: video

* Given the page contains:

  ```html
  <video title="Intro" src="/long.wav"></video>
  ```

* When I play the "Intro" video
* Then the "Intro" video should be playing

### Example: custom controls are ordinary buttons

* Given the page contains:

  ```html
  <audio aria-label="Song" src="/long.wav" id="a"></audio>
  <button onclick="a.play()">Start</button>
  ```

* When I click the "Start" button
* Then the "Song" audio should be playing

## Rule: Its sound can be turned off and on

### Example: mute

* Given the page contains:

  ```html
  <audio aria-label="Song" src="/long.wav" controls></audio>
  ```

* When I mute the "Song" audio
* Then the "Song" audio should be muted

### Example: unmute

* Given the page contains:

  ```html
  <audio aria-label="Song" src="/long.wav" muted></audio>
  ```

* When I unmute the "Song" audio
* Then the "Song" audio should be unmuted

## Rule: It fails on anything else

`@fails`
### Example: play a button

* Given the page contains:

  ```html
  <button>Song</button>
  ```

* When I play the "Song" button

`@fails`
### Example: pause a heading

* Given the page contains:

  ```html
  <h1>Song</h1>
  ```

* When I pause the "Song" heading

`@fails`
### Example: mute a link

* Given the page contains:

  ```html
  <a href="/">Song</a>
  ```

* When I mute the "Song" link

`@fails`
### Example: no match

* Given the page contains:

  ```html
  <p>Nothing here</p>
  ```

* When I play the "Song" audio
