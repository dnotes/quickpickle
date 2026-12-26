Feature: Manual: Index

The Index is the Sidebar, which lists every subject, facet, rule and scenario,
as in the spec's index. A link scrolls to its place, and with JavaScript, the
Index follows along, marking the scenario being read.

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

  Rule: Going to a scenario

    @html @desktop @tablet
    Scenario: Going to a scenario
      When I click "Two" in the "Index" region
      Then the "Two" scenario should be scrolled to

    @html @mobile
    Scenario: ...from the Index screen, on small screens
      When I click "Index" in the "Footer" menu
      And I click "Two" in the "Index" region
      Then the "Two" scenario should be scrolled to
      And the "Index" region should be hidden

    @html @mobile @nojs
    Scenario: ...even without JavaScript
      When I click "Index" in the "Footer" menu
      And I click "Two" in the "Index" region
      And I click "Scenario" in the "Footer" menu
      Then the "Two" scenario should be scrolled to

  Rule: Following along

    @html
    Scenario: Following along
      When I click "Doing 1 things" in the "Index" region
      Then the "Doing 1 things" link should be current
      When I click "Two" in the "Index" region
      Then the "Two" link should be current
      And the "Doing 1 things" link should not be current

    @html
    Scenario: ...marking the top scenario, even when the next is short
      When I click "Another" in the "Index" region
      Then the "Another" link should be current
      And the "Doing 1 things" link should not be current

    @html
    Scenario: ...or the rule, for the scenario merged into it
      When I click "One" in the "Index" region
      Then the "One" link should be current
      When I click "Another" in the "Index" region
      Then the "Another" link should be current
      And the "One" link should not be current

  Rule: Collapsing subjects and facets

    @html @nojs
    Scenario: Collapsing subjects and facets
      When I click the "Subheading" section in the "Index" region
      Then the "Two" link should be hidden
      But the "Subheading" link should be visible

  Rule: Resizing the Index

    The Index is 30rem wide at first, 450 pixels in the page's 15px font.

    @html
    Scenario: Resizing the Index
      When I drag the "Resize the Index" separator 100 pixels right
      Then the Index should be 550 pixels wide

    @html
    Scenario: ...or with the arrow keys
      When I focus the "Resize the Index" separator
      And I press ArrowRight
      Then the Index should be 466 pixels wide
