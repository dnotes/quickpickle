## Writing a Gherkin Spec

This task seems to be different from any other form of testing, including
Gherkin-based BDD, behavioral testing patterns in Playwright or other test
harnesses, or what people have come to call spec-driven development.

When beginning a Gherkin Spec or developing new functionality, please note
the principles in [SPEC_GUIDE.md].

### Check with the human:
- After stubbing the Rules and Scenarios for the first Feature of a new spec
- After stubbing the Rules and Scenarios for very complex new behavior
- Before naming a new Subject or Subheading
- Before changing the Layers
  
### Tell the human:
- Any time step definitions are changed or added

[SPEC_GUIDE.md]: ./spec/SPEC_GUIDE.md

<!-- GherkinSpec guide -->
## The spec

This project's specification is a GherkinSpec in `spec`. 

Its features say what the app does and how people do it, and they run as tests. 
Its index is in `README.md`.

Before writing or changing the spec, read the Gherkin Spec guide: `spec/SPEC_GUIDE.md`.

Check with the developers before naming a new subject or subheading, and before changing the layers.
Tell the developers whenever step definitions are changed or added. Run `gherkinspec index`
after changing the spec, and make sure the result is coherent.
<!-- /GherkinSpec guide -->
