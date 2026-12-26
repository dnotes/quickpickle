Feature: Manual: Layers

Each scenario shows its layers. The Sidebar's Settings, collapsed at first,
highlight a layer group's or a layer's scenarios, and show or hide each layer's.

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

  Rule: Seeing a scenario's layers

    @html
    Scenario: Seeing a scenario's layers
      Then the "Another" scenario should be tagged "@api"

  Rule: Highlighting layers

    @html @nojs
    Scenario Outline: Highlighting <control>
      When I click "Settings" in the "Index" navigation
      And I check the "Highlight <control>" checkbox
      Then the "<highlighted>" scenario should be highlighted
      But the "<other>" scenario should not be highlighted

      Examples:
        | control     | highlighted | other |
        | behavior    | One         | Two   |
        | @api        | One         | Two   |
        | interaction | Two         | One   |
        | @ui         | Two         | One   |

    @html @nojs @light @dark
    Scenario: ...in the group's color
      When I click "Settings" in the "Index" navigation
      And I check the "Highlight @ui" checkbox
      Then the "Two" scenario should be highlighted like "interaction"

    @html
    Scenario: A group's highlight turns its layers' off
      When I click "Settings" in the "Index" navigation
      And I check the "Highlight interaction" checkbox
      Then the "Highlight @ui" checkbox should be disabled
      When I uncheck the "Highlight interaction" checkbox
      Then the "Highlight @ui" checkbox should be enabled

    @html @nojs
    Scenario: A rule is highlighted only for the scenario merged into it
      When I click "Settings" in the "Index" navigation
      And I check the "Highlight behavior" checkbox
      Then the "One" rule should be highlighted in the Index
      But the "Two" rule should not be highlighted in the Index

  Rule: Hiding a layer

    @html @nojs
    Scenario: Hiding a layer
      When I click "Settings" in the "Index" navigation
      And I uncheck the "Show @ui" checkbox
      Then the "Two" link should be hidden
      But the "Another" link should be visible
