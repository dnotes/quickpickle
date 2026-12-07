# web-spec: browser support

**Chromium is the target.** Other browsers work wherever they can, and differences are tracked here so people know. This is about how
`@quickpickle/playwright` behaves, since the spec itself doesn't name browsers.

Measured with Playwright's own browsers, unless marked "(code)", which means read from the source. "Not tested" means nothing is
known yet, not that it fails.

## Differences

| Feature | Chromium | Firefox | WebKit | Note |
|---|---|---|---|---|
| H.264 video (most MP4s) | **No** | Reports support | Reports support | Playwright's Chromium lacks the codec. Chrome itself may be needed |
| Downloads | Works | Works | **No download event** | Even from a real server. Not investigated |
| Clipboard | Works | **Refused** (code) | **Refused** (code) | The library only grants clipboard permissions in Chromium |
| Requests served by a route, while offline | **Still succeed** | Blocked | Blocked | The library should block these itself so `offline` means one thing |
| Text of a `beforeunload` dialog | Empty | The browser's own wording | The page's text | Don't check its text |
| Autoplay | Muted video only: audio stays paused, even when muted | Not tested | Not tested | Browser policy. `I play` still works on audio |
| Real network throttling for `slow` | Available | Not tested | Not tested | Uses Chromium's developer tools protocol. The route delay used instead works in all three |

## Works in all three

- Browser dialogs: holding one open, reading it, accepting, dismissing and entering text
- `beforeunload`: opening when a link is clicked, staying on the page when dismissed, and leaving when accepted
- New tabs and pop-ups appearing without a listener
- Iframes used as regions
- Playing, pausing and muting audio, and reading `ended`, tested with a short WAV file. In Firefox, the clip finished before I could check it mid-play
- `navigator.onLine` following `the network is offline`, and delaying requests for `slow`
- A fake `https://spec.test` address for test pages

## Only tried in Chromium

Most of the element states, `{click}` with modifiers, form controls, dragging, the name fallback, selecting a tab by position or title, `open`,
`clickable`, and copying and pasting.

## Still unclear

- **Seeking in media:** setting the position worked in Firefox and WebKit but stayed at 0 in Chromium. That may just be because the routed test file
  couldn't be seeked. Tracked in #439932.
