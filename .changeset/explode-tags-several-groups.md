---
"quickpickle": minor
---

Explode tags now handles a single tag in separate groups. This is preparation
for Gherkin Spec, but it is how they were intended to be handled anyhow. For
example, if you wanted to separate @desktop, @mobile, and @keyboard as device
form factors with different inputs, but also @light and @dark as themes, you 
may not want different scenarios for @keyboard @dark and @keyboard @light. So,
you could use these explodeTags groups:

- ['desktop','mobile','keyboard']
- ['keyboard','light','dark']

Then, you would get the following five runs:

- @desktop @light
- @desktop @dark
- @mobile @light
- @mobile @dark
- @keyboard