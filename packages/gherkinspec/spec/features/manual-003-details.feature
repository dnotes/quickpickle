Feature: Manual: Details

A scenario's details are its Gherkin, written as in an IDE, with its rule's and
its own name, but not their keywords.

  Background:
    Given the following config:
    ```yaml
    subjects: [Example]
    layers:
      - { name: api, group: behavior }
      - { name: ui, group: interaction }
    ```
    And the following feature:
    ```gherkin
    Feature: Example: Subheading

      Rule: One

        @api
        Scenario: One
          When I do one thing

        @api
        Scenario: Another
          When I do another thing

        @ui
        Scenario: Another
          When I click "Another thing"

        @api
        Scenario Outline: Doing <n> things
          When I do <n> things

          Examples:
            | n |
            | 1 |
            | 2 |

      Rule: Two

        @ui
        Scenario: Two
          When I click "Two"
    ```

  Rule: Reading Gherkin as in an IDE

    @html
    Scenario: Reading Gherkin as in an IDE
      When I click "Doing 1 things" in the "Index" region
      Then the "Doing <n> things" heading should be in a fixed-width font

    @html
    Scenario: ...with its strings highlighted
      Then the string "Another thing" should be highlighted

    @html
    Scenario: ...naming rules and scenarios without their keywords
      When I click "Two" in the "Index" region
      Then "Scenario:" should not be in the "Current Scenario" region
      And "Rule:" should not be in the "Current Rule" region
