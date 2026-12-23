Feature: CLI: gherkinspec index

`gherkinspec index` writes the spec's index into its README, and with
`--check`, checks that it is up to date.

  Background:
    Given the following config:
    ```yaml
    subjects: [posts]
    ```
    And a "Posts" feature

  Rule: The index is written into the spec's README

    @api
    Scenario: The index is written into the spec's README
      When the index is written
      Then the README should contain:
      ```md
      ## [Posts](Posts.feature)
      ```

    @cli
    Scenario: ...by "gherkinspec index"
      When I run "gherkinspec index"
      Then I should see "Wrote README.md"
      And the README should contain:
      ```md
      ## [Posts](Posts.feature)
      ```

    @api
    Scenario: ...which can be anywhere
      Given the following config:
      ```yaml
      subjects: [posts]
      readme: docs/SPEC.md
      ```
      When the index is written
      Then the file "docs/SPEC.md" should contain:
      ```md
      ## [Posts](../Posts.feature)
      ```

  Rule: The index is written between its markers

    The rest of the README is kept as it is.

    @api
    Scenario: The index is written between its markers
      Given the README:
      ```md
      # Posts app

      <!-- GherkinSpec -->
      <!-- /GherkinSpec -->

      The end.
      ```
      When the index is written
      Then the README should start with:
      ```md
      # Posts app

      <!-- GherkinSpec v
      ```
      And the README should contain:
      ```md
      ## [Posts](Posts.feature)

      <!-- /GherkinSpec -->

      The end.
      ```

    @api
    Scenario: ...replacing any older index
      Given the README:
      ```md
      <!-- GherkinSpec v0.9 -->
      The old index.
      <!-- /GherkinSpec -->
      ```
      When the index is written
      Then the README should not contain "The old index."

    @api
    Scenario: ...or at the end of a README without them
      Given the README:
      ```md
      # Posts app
      ```
      When the index is written
      Then the README should start with:
      ```md
      # Posts app

      <!-- GherkinSpec v
      ```

    @api
    Scenario: ...but not without the end marker
      Given the README:
      ```md
      <!-- GherkinSpec -->
      ```
      When the index is written
      Then the spec should have a "Missing end marker" error

  Rule: The index is dated

    Its start marker says when it was generated:
    `<!-- GherkinSpec v1.0-next.0 index generated on 2026-12-23 -->`

    @api
    Scenario: The index is dated
      When the index is written
      Then the index should be dated today

    @api
    Scenario: ...and the date changes only when the index does
      Given the index was generated on "2026-01-01"
      When the index is written
      Then the index should be dated "2026-01-01"

  Rule: Checking the index writes nothing

    The check fails if the index is out of date or the spec has errors, so it
    can run in CI.

    @api
    Scenario: Checking the index writes nothing
      When the index is checked
      Then the check should fail
      And there should be no README

    @api
    Scenario: ...and passes when the index is up to date
      When the index is written
      And the index is checked
      Then the check should pass

    @cli
    Scenario: ...and says what to do
      When I run "gherkinspec index --check"
      Then the command should fail
      And I should see "README.md is out of date: run gherkinspec index"
