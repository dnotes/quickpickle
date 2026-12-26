Feature: Manual: Headers

Headers above the scenarios say where you are: the subject's banner sticks at
the top while the subject is read, and below it, each facet's, while the facet
is; below them, the rule's name, then the scenario's.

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
    Feature: Example

      The subject's description.
    ```
    And the following feature:
    ```gherkin
    Feature: Example: Subheading

      The subheading's description.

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

  Rule: Seeing where you are

    @html
    Scenario: Seeing where you are
      When I click "Two" in the "Index" region
      Then "The subject's description." should be in the "Sticky Header" region
      And "The subheading's description." should be in the "Sticky Header" region

    @html @nojs
    Scenario: ...even without JavaScript
      When I click "Two" in the "Index" region
      Then "The subject's description." should be in the "Sticky Header" region
      And "The subheading's description." should be in the "Sticky Header" region

    @html @mobile
    Scenario: ...with their descriptions in the Feature screen, on small screens
      When I click "Index" in the "Footer" menu
      And I click "Two" in the "Index" region
      Then "The subheading's description." should not be on the page
      When I click "Feature" in the "Footer" menu
      Then "The subheading's description." should be in the "Sticky Header" region

    @html @tablet @desktop
    Scenario: ...with the scenario's name right below its rule's
      Given the following feature in "Example-Long.feature":
      ```gherkin
      Feature: Example: Long
        Rule: Three
          @api
          Scenario: Three
            When I do another thing
            And I do one thing
            And I do another thing
            And I do one thing
            And I do another thing
            And I do one thing
            And I do another thing
            And I do one thing
            And I do another thing
            And I do one thing
            And I do another thing
            And I do one thing
      ```
      When I click "Three" in the "Index" region
      Then the "Three" scenario's name should stick right below its rule's
