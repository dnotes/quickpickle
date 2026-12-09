---
"@quickpickle/playwright": minor
---

Requests made by the page are recorded in `world.network`, with steps to check them: `a (GET) request to "x" should (not) have been made`, `a (GET) request to "x" should (not) have returned 200`, and `I wait for a (GET) request to "x"`, which waits for it to finish. Also `world.waitForRequest()`, `world.findRequest()` and `world.expectNoRequest()`.
