---
"quickpickle": patch
---

Step definitions are no longer passed a trailing `undefined` when the step has no data table or doc string, so rest parameters and `arguments.length` see only the step's parameters, as in Cucumber.
