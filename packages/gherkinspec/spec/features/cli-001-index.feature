Feature: CLI: gherkinspec index

`gherkinspec index` writes the spec's index into its README, and with
`--check`, checks that it is up to date. The `markdown:` settings in the
spec's file say how the index is written.

  Background:
    Given the following feature in "example-001-subheading.feature":
    ```gherkin
    Feature: Example: Subheading
      Rule: One
        Scenario: 1.1
        Scenario: 1.2
      Rule: Two
        Scenario: 2.1
        Scenario: 2.2
    ```

  Rule: The index is written into the spec's README

    @api
    Scenario: The index is written into the spec's README
      When the index is written
      Then the README should contain:
      ```md
      ### [Subheading](example-001-subheading.feature)
      ```

    @cli
    Scenario: ...by `gherkinspec index`
      When I run "gherkinspec index"
      Then I should see "Wrote README.md"
      And the README should contain:
      ```md
      ### [Subheading](example-001-subheading.feature)
      ```

    @api
    Scenario: ...which can be anywhere
      Given the following config:
      ```yaml
      readme: docs/SPEC.md
      ```
      When the index is written
      Then the file "docs/SPEC.md" should contain:
      ```md
      ### [Subheading](../example-001-subheading.feature)
      ```

  Rule: The index is written between its markers

    The rest of the README is kept as it is.

    @api
    Scenario: The index is written between its markers
      Given the README:
      ```md
      # Example app

      <!-- GherkinSpec -->
      <!-- /GherkinSpec -->

      The end.
      ```
      When the index is written
      Then the README should start with:
      ```md
      # Example app

      <!-- GherkinSpec
      ```
      And the README should end with:
      ```md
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
      # Example app
      ```
      When the index is written
      Then the README should start with:
      ```md
      # Example app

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

  Rule: Setting spacing

    @markdown
    Scenario Outline: Spacing <int>: <spacing>
      Given the "markdown.spacing" config is "<int>"
      Then subjects are spaced <subjectSpacing>
      And subheadings are spaced <subheadingSpacing>
      And level 1 listitems are spaced <level1Spacing>
      And level 2 listitems are spaced <level2Spacing>

    Examples:
      | spacing       | int | subjectSpacing   | subheadingSpacing | level1Spacing    | level2Spacing    |
      | none          |  0  | tight            | tight             | tight            | tight            |
      | subjects      |  1  | before and after | tight             | tight            | tight            |
      | subheadings   |  2  | before and after | before and after  | tight            | tight            |  
      | before rules  |  3  | before and after | before and after  | before           | tight            |
      | around rules  |  4  | before and after | before and after  | before and after | tight            |
      | everywhere    |  5  | before and after | before and after  | before and after | before and after |

  Rule: Showing a spec's layers

    @markdown
    Scenario Outline: showLayers: <setting> should <par> the layer paragraph and <list> the layer list
      Given an "@api" behavior layer
      And a "@ui" interaction layer
      When the "markdown.showLayers" config is "<setting>"
      Then the README should <par> the layer paragraph
      And the README should <list> the layer list
  
    Examples:
      | setting | par  | list |
      | none    | hide | hide |
      | list    | hide | show |
      | full    | show | show |

  Rule: Showing a scenario's layers

    By default, scenarios with some but not all of a group's layers
    will show which of that group's layers they are in.

    @markdown
    Scenario Outline: showScenarioLayers: <setting> shows <description>
      Given an "@api" behavior layer
      And a "@desktop" interaction layer
      And a "@mobile" interaction layer
      And an "Example" <tags> scenario
      When the "markdown.showScenarioLayers" config is "<setting>"
      Then the "Example" scenario should show as "<shown>"

    Examples:
      | setting | tags                  | shown                    | description |
      | none    | @api @mobile          | Example                  | no scenario layers |
      | partial | @api @mobile          | Example `@mobile`        | scenarios with only some of a group's layers |
      | partial | @api @desktop @mobile | Example                  | scenarios with only some of a group's layers |
      | partial | @mobile               | Example `@mobile`        | scenarios with only some of a group's layers |
      | all     | @api @mobile          | Example `@api` `@mobile` | all scenario layers |

  Rule: Highlighting layer groups

    Nothing is highlighted by default. A style is "*" or "_" for italic, "**"
    or "__" for bold, "***" for both, ">" for a blockquote, or any other text to
    write before the name.

    @markdown
    Scenario Outline: <description>
      Given an "@api" behavior layer
      And a "@ui" interaction layer
      And an "Example" <tags> scenario
      When the "markdown.highlight.<group>" config is "'<style>'"
      Then the "Example" scenario should show as "<shown>"

    Examples:
      | group       | style | tags     | shown         | description  |
      | interaction | _     | @ui      | _Example_     | interaction  |
      | behavior    | __    | @api     | __Example__   | behavior     |
      | interaction | *     | @ui      | *Example*     | italic       |
      | interaction | **    | @ui      | **Example**   | bold         |
      | interaction | ***   | @ui      | ***Example*** | bold italic  |
      | interaction | >     | @ui      | > Example     | blockquote   |
      | interaction | ↳     | @ui      | ↳ Example     | custom prefix  |
      | interaction | **    | @api     | Example       | scenarios without the group are not highlighted |
      | interaction | **    | @api @ui | Example       | scenarios with both groups are not highlighted |

    @markdown
    Scenario: Nothing is highlighted in a spec with only one group's layers
      Given a "@ui" interaction layer
      And an "Example" @ui scenario
      When the "markdown.highlight.interaction" config is "_"
      Then the "Example" scenario should show as "Example"
