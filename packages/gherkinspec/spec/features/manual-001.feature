Feature: Manual

Gherkin Spec is made to build an application manual that documents everything
an application does and how a person does it. The gherkinspec CLI builds an
HTML page (the Manual), which works with or without JS. It is built directly
from the Gherkin tests so it is always up-to-date with the actual behavior of
the application.

  Background:
    Given an "@api" behavior layer
    And a "@ui" interaction layer
    Given the README:
    ```md
    # Example Spec

    This spec demonstrates a Manual produced by a Gherkin Spec.

    <!-- GherkinSpec -->
    <!-- /GherkinSpec -->

    created Dec. 2026
    ```
    And the following feature:
    ```gherkin
    Feature: Example

      This is a Subject in a Gherkin Spec.

      Background:
        Given a background step

      Rule: Example Rule

        @api @ui
        Scenario: Example Scenario
          When I build a Gherkin Spec
          Then it looks like this
    ```

  Rule: Screen layouts

    Image: ../screenshots/manual-layout-desktop-light.png

    @html @light @dark @soft
    Scenario Outline: <device>
      Given the browser size is <device>
      Then all accessibility tests should pass
      And the layout screenshot should match

      Examples:
      | device |
      | desktop |
      | tablet |
      | mobile |

  Rule: Showing or hiding the Index

    @html @mobile @js @nojs
    Scenario: ...on small screens

      Image: ../screenshots/manual-layout-mobile-light.png

      On mobile devices and small screens, the index is an overlay shown from
      a button in the footer.

      When I click "Index" in the "Footer" navigation
      Then I should see the "Index" navigation

    @html @tablet @desktop @widescreen @js @nojs
    Scenario: ...on larger screens

      On larger screens, the index is a sidebar on the left side of the screen.
      It is shown by default but may be hidden.

      When I click "Hide Sidebar"
      Then I should not see the "Index" navigation
      When I click "Show Sidebar"
      Then I should see the "Index" navigation

  Rule: Readme file text

    @html @nojs @js
    Scenario: Readme file text

      All of the text from the Readme file is shown at the beginning of the
      Manual.

      Then "This spec demonstrates a Manual" should be in the "Overview" region
      And "created Dec. 2026" should be in the "Overview" region
