# Feature: Feed

A **feed** is a list of articles that loads more as a user scrolls.

- **ARIA role:** `feed`
- **Pattern:** `feed`
- **Sources:** [WAI-ARIA `feed`](https://www.w3.org/TR/wai-aria-1.2/#feed)

## Rule: A feed holds articles

### Example: a labelled feed

* Given the page contains:

  ```html
  <div role="feed" aria-label="News"><article>One</article><article>Two</article></div>
  ```

* Then the "News" feed should be visible
* And the "One" article should be in the "News" feed

### Example: it can be busy loading more

* Given the page contains:

  ```html
  <div role="feed" aria-label="News" aria-busy="true"></div>
  ```

* Then the "News" feed should be busy
