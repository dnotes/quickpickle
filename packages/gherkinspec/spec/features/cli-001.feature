Feature: CLI

The gherkinspec command has tools for working with a spec. Each command is
a subheading of this subject, and `gherkinspec --help` lists them.

  Background:
    Given the following config:
    ```yaml
    subjects: [posts]
    ```
    And a "Posts" feature

  Rule: The command finds the spec

    @cli
    Scenario: The command finds the spec
      When I run "gherkinspec index"
      Then I should see "Wrote README.md"

    @cli
    Scenario: ...or is given its file or directory
      Given the "docs/_gherkinspec.yml" file
      When I run "gherkinspec index docs"
      Then I should see "Wrote docs/README.md"

    @cli
    Scenario: ...and must be given one when there are several
      Given the "docs/_gherkinspec.yml" file
      When I run "gherkinspec index"
      Then the command should fail
      And I should see "Several specs here; name one:"

  Rule: Errors fail the command

    @cli
    Scenario: Errors fail the command
      Given the following feature:
      ```gherkin
      Feature: Posts
        Image: missing.png
      ```
      When I run "gherkinspec index"
      Then the command should fail
      And I should see "✗ Posts.feature:1: Missing file: missing.png"

    @cli
    Scenario: ...and warnings do not
      Given a "Foo" feature
      When I run "gherkinspec index"
      Then the command should succeed
      And I should see '⚠ Foo.feature: Undeclared subject: add "Foo" to subjects: in _gherkinspec.yml'
