Feature: CLI: gherkinspec html

`gherkinspec html` writes the spec's manual: one web page, with no other files,
and with `--check`, checks that it is up to date. The `html:` setting in the
spec's file says where it is written.

  Background:
    Given the following feature:
    ```gherkin
    Feature: Example
      Scenario: Example
        When I do something
    ```

  Rule: The manual is written beside the spec's file

    @api
    Scenario: The manual is written beside the spec's file
      When the manual is written
      Then the file "spec.html" should contain:
      ```html
      <!DOCTYPE html>
      ```

    @cli
    Scenario: ...by `gherkinspec html`
      When I run "gherkinspec html"
      Then I should see "Wrote spec.html"

    @api
    Scenario: ...which can be anywhere
      Given the "html" config is "docs/spec.html"
      When the manual is written
      Then the file "docs/spec.html" should contain:
      ```html
      <!DOCTYPE html>
      ```

  Rule: Checking the manual writes nothing

    The check fails if the manual is out of date or the spec has errors, so it
    can run in CI.

    @api
    Scenario: Checking the manual writes nothing
      When the manual is checked
      Then the check should fail
      And there should be no manual

    @api
    Scenario: ...and passes when the manual is up to date
      When the manual is written
      And the manual is checked
      Then the check should pass

    @cli
    Scenario: ...and says what to do
      When I run "gherkinspec html --check"
      Then the command should fail
      And I should see "spec.html is out of date: run gherkinspec html"
