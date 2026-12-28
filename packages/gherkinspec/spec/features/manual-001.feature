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

        Description for a Rule

        @api @ui
        Scenario: Example Scenario

          Description for a Scenario

          When I build a Gherkin Spec
          Then it looks like this
    ```

  Rule: Screen layouts

    Image: ../screenshots/manual-layout-desktop-light.png

    @html @light @dark @soft @visual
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

    @html @mobile @tablet @desktop @widescreen @js @nojs
    Scenario: Showing or hiding the Index

      Given the Index is hidden
      When I click "Show Index" in the "App bar" menu
      Then I should see the "Index" region
      When I click "Hide Index" in the "App bar" menu
      Then I should not see the "Index" region

    @html @mobile @js @nojs
    Scenario: The Index starts out hidden on mobile devices

      Image: ../screenshots/manual-layout-mobile-light.png

      Then I should not see the "Index" region

    @html @tablet @desktop @widescreen @js @nojs
    Scenario: ...but shows as a sidebar for larger screens
      Then I should see the "Index" region

  Rule: Opening the settings menu

    @html @mobile @js @nojs
    Scenario: Opening the settings menu

      Open the settings menu by clicking on the link in the main menu.
      On mobile devices, the "Settings" menu is fullscreen.

      When I click "Settings" in the "App bar" menu
      Then I should see the "Settings" menu
      When I click "Manual" in the "App bar" menu
      Then I should not see the "Settings" menu

    @html @tablet @desktop @widescreen @js @nojs
    Scenario: ...which closes with "Settings" again on larger screens
      When I click "Settings" in the "App bar" menu
      Then I should see the "Settings" menu
      When I click "Settings" in the "App bar" menu
      Then I should not see the "Settings" menu

  Rule: Linking to the repository

    The manual automatically links to the project's git repository.

    @html @mobile @desktop
    Scenario: Linking to the repository
      Given the "package.json" file:
        ```json
        { "repository": "github:example/app" }
        ```
      Then the "href" attribute of the "GitHub" link should be "https://github.com/example/app"

    @html @desktop
    Scenario: ...or to its package's folder
      Given the "package.json" file:
        ```json
        { "repository": { "url": "git+https://github.com/example/app.git", "directory": "packages/web" } }
        ```
      Then the "href" attribute of the "GitHub" link should be "https://github.com/example/app/tree/HEAD/packages/web"

    @html @desktop
    Scenario: There is no link if the package.json does not have a repository field
      Given the "package.json" file:
      ```json
      {}
      ```
      Then I should not see the "GitHub" link

  Rule: Descriptions

    @html @mobile @tablet @desktop @widescreen
    Scenario: ...are shown by default
      Then I should see "This is a Subject in a Gherkin Spec."
      And I should see "Description for a Scenario"

    @html @tablet @desktop @widescreen @js @nojs
    Scenario: ...sticky on large screens
      Then the subject's description should be sticky

    @html @mobile @js @nojs
    Scenario: ...but not on mobile
      Then the subject's description should not be sticky
      But I should see "This is a Subject in a Gherkin Spec."

  Rule: Descriptions settings

    @html @mobile @desktop @js @nojs
    Scenario: Hiding all descriptions
      When I choose "Hidden" for the "Descriptions" input in the "Settings" menu
      Then I should not see "This is a Subject in a Gherkin Spec."
      And I should not see "Description for a Rule"
      And I should not see "Description for a Scenario"

    @html @desktop @js @nojs
    Scenario: Showing descriptions
      When I choose "Shown" for the "Descriptions" input in the "Settings" menu
      Then the subject's description should not be sticky
      But I should see "This is a Subject in a Gherkin Spec."

    @html @mobile @js @nojs
    Scenario: Making descriptions sticky
      When I choose "Sticky" for the "Descriptions" input in the "Settings" menu
      Then the subject's description should be sticky

  Rule: Readme file text

    @html @nojs @js
    Scenario: Readme file text

      All of the text from the Readme file is shown at the beginning of the
      Manual.

      Then "This spec demonstrates a Manual" should be in the "Overview" region
      And "created Dec. 2026" should be in the "Overview" region
