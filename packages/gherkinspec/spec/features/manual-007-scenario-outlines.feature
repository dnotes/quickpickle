Feature: Manual: Scenario Outlines

A Scenario Outline is written once, with its parameters and its Examples
tables. With JavaScript, its steps show the values of the example chosen.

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

  Rule: Reading a Scenario Outline

    @html @nojs
    Scenario: Reading a Scenario Outline
      When I click "Doing 1 things" in the "Index" region
      Then "When I do <n> things" should be in the "Current Scenario" region
      And the Examples table should be indented like the steps

    @html
    Scenario: ...with the first example's values, with JavaScript
      When I click "One" in the "Index" region
      Then "When I do 1 things" should be in the "Current Rule" region

    @html @mobile
    Scenario: ...with its Examples tables scrolling sideways
      Given the following feature in "Example-Wide.feature":
      ```gherkin
      Feature: Example: Wide
        @api
        Scenario Outline: Three
          When I do "<thing>"

          Examples:
            | thing                                                                                          |
            | a-thing-much-too-long-to-fit-on-a-small-screen-beside-anything-at-all-even-in-a-fixed-width-font |
      ```
      When I click "Index" in the "Footer" menu
      And I click "Three" in the "Index" region
      Then the Examples table should scroll sideways in the scenario

  Rule: Choosing an example

    @html
    Scenario: Choosing an example
      When I click "Doing 1 things" in the "Index" region
      And I click the "2" row
      Then "When I do 2 things" should be in the "Current Scenario" region
      And the "Doing 2 things" link should be current

    @html
    Scenario: ...with the arrow keys
      When I click "Doing 1 things" in the "Index" region
      And I focus the "1" row
      And I press ArrowDown
      Then "When I do 2 things" should be in the "Current Scenario" region

    @html
    Scenario: ...or from the Index
      When I click "Doing 2 things" in the "Index" region
      Then "When I do 2 things" should be in the "Current Scenario" region
      And the "Doing 2 things" link should be current
