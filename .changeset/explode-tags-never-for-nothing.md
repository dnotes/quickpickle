---
"quickpickle": patch
---

This fixes an edge case with explodeTags where a tag in two different explode
groups might result in a test run without any tag from either of those groups.
