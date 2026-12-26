Feature: Descriptions

In Gherkin, any feature, rule, scenario or example may have arbitrary
descriptive text after the declaration line. A GherkinSpec extends
these arbitrary descriptions in the following ways:

  Rule: Writing Gherkin descriptions

    @api
    Scenario: Descriptions can have any text
      Given an "Example" scenario with the following description text:
        ```
        Arbitrary description text, on as many lines as it needs.

        Even with blank lines, *Markdown*, or: colons.
        ```
      Then the spec should parse

  Rule: Descriptions are written in Markdown

    The index writes them into the README as they are, and the manual shows
    them as their Markdown is rendered.

    @markdown @html
    Scenario: Descriptions are written in Markdown
      Given an "Example" feature with the following description text:
        ```
        Some *emphasis*.
        ```
      Then the output should contain:
        ```md
        Some *emphasis*.
        ```

    @html
    Scenario: ...but HTML is escaped and shown as text for the manual
      Given an "Example" feature with the following description text:
        ```
        Some <b>bold</b> text.
        ```
      Then I should see "Some <b>bold</b> text."

  Rule: Choosing which descriptions are written in the Readme

    Background:
      Given the following feature:
        ```gherkin
        Feature: Example
          Description for Subjects
        ```
      And the following feature in "Example-Facet.feature":
        ```gherkin
        Feature: Example: Facet
          Description for Facets / Subheadings

          Scenario: Example top-level scenario
            Description for top-level Scenarios and Examples

          Rule: Example rule
            Description for Rules

            Scenario: Example scenario
              Description for all Scenarios and Examples

            Scenario Outline: Example Outline <n>
              Description for all Scenario Outlines

              Examples:
                Description for Example tables

                | n |
                | 1 |
                | 2 |
        ```

    @markdown
    Scenario: Descriptions 0: none
      Given the "markdown.descriptions" config is "0"
      Then the README should hide "Description for"

    @markdown
    Scenario Outline: Descriptions <level>: <shown>
      Given the "markdown.descriptions" config is "<level>"
      Then the README should <level1> "Description for Subjects"
      And the README should <level2> "Description for Facets / Subheadings"
      And the README should <level3> "Description for Rules"
      And the README should <level4> "Description for top-level Scenarios and Examples"
      And the README should <level5> "Description for all Scenarios and Examples"
      And the README should show "Description for <shown>"

      Examples:
        | level | shown                             | level1 | level2 | level3 | level4 | level5 |
        | 1     | Subjects                          | show   | hide   | hide   | hide   | hide   |
        | 2     | Facets / Subheadings              | show   | show   | hide   | hide   | hide   |
        | 3     | Rules                             | show   | show   | show   | hide   | hide   |
        | 4     | top-level Scenarios and Examples  | show   | show   | show   | show   | hide   |
        | 5     | all Scenarios and Examples        | show   | show   | show   | show   | show   |
        | 5     | all Scenario Outlines             | show   | show   | show   | show   | show   |
        | 5     | Example tables                    | show   | show   | show   | show   | show   |

    @html
    Scenario: ...but the manual shows all of them
      Then I should see "Description for Subjects"
      And I should see "Description for Facets / Subheadings"
      And I should see "Description for Rules"
      And I should see "Description for top-level Scenarios and Examples"
      And I should see "Description for all Scenarios and Examples"
      And I should see "Description for all Scenario Outlines"
      And I should see "Description for Example tables"

    @markdown @html
    Scenario: A feature's description is written under its heading
      Then the output should contain:
        ```md
        ## [Example](Example.feature)

        Description for Subjects

        ```

    @markdown @html
    Scenario: ...and a rule's or scenario's in its list item
      Given the "markdown.descriptions" config is "5"
      Then the output should contain:
        ```md
        - Example rule

          Description for Rules

          - Example scenario

            Description for all Scenarios and Examples

        ```

    @markdown @html
    Scenario: A scenario outline's description is only printed once, even if it is expanded
      Given the "markdown.descriptions" config is "5"
      Then the README should show "Description for all Scenario Outlines" 1 time
