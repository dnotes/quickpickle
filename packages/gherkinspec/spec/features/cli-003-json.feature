Feature: CLI: gherkinspec json

`gherkinspec json` prints the spec as JSON, as gherkinspec reads it: its config,
subjects, features, rules and scenarios, with their steps, and its errors and
warnings.

  Background:
    Given the following feature:
    ```gherkin
    Feature: Example
      Scenario: Example
        When I do something
    ```

  Rule: The spec is written as JSON

    @api
    Scenario: The spec is written as JSON
      When the spec is written as JSON
      Then the JSON value at "subjects.0.feature.scenarios.0.steps.0.text" should be "I do something"

    @cli
    Scenario: ...by `gherkinspec json`
      When I run "gherkinspec json"
      Then I should see "I do something"

    @cli
    Scenario: ...or to a file
      When I run "gherkinspec json --out spec.json"
      Then the file "spec.json" should contain:
      ```
      "text": "I do something"
      ```

  Rule: The JSON is the same on every machine

    @api
    Scenario: Paths are from the spec's directory
      When the spec is written as JSON
      Then the JSON value at "subjects.0.feature.path" should be "Example.feature"

    @api
    Scenario: The Gherkin AST is left out
      When the spec is written as JSON
      Then the JSON should have no value at "subjects.0.feature.feature"
