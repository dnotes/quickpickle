Feature: Manual: Backgrounds

The Manual shows all Background steps for a scenario together, whether they
come from the Feature or the Rule. These are displayed in a short bar above the
Scenario, or on wide screens with JavaScript, beside it in a panel that scrolls 
along. The display can be chosen in the page settings.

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

      Background:
        Given a feature background

      Rule: One

        Background:
          Given a rule background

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

  Rule: Seeing a rule's Background

    @html
    Scenario: Seeing a rule's Background
      When I click "Another" in the "Index" region
      Then "Given a feature background" should be in the "Current Background" region
      And "Given a rule background" should be in the "Current Background" region

    @html
    Scenario: ...or only its feature's, when the rule has none
      When I click "Two" in the "Index" region
      Then "Given a feature background" should be in the "Current Background" region
      But "Given a rule background" should not be in the "Current Background" region

    @html @nojs
    Scenario: ...collapsed in the rule, without JavaScript
      When I click "Another" in the "Index" region
      Then "Given a rule background" should not be in the "Current Background" region
      When I click "Background" in the "Current Background" region
      Then "Given a rule background" should be in the "Current Background" region

  Rule: Reading beside the Background

    @html @desktop @widescreen
    Scenario: Reading beside the Background
      When I click "Doing 1 things" in the "Index" region
      Then the Background should be beside the scenarios
      And the "Doing <n> things" scenario should be marked

    @html @desktop @widescreen
    Scenario: ...which changes from rule to rule
      When I click "Subheading" in the "Index" region
      Then the "One" rule's Background should be shown
      But the "Two" rule's Background should be hidden

    @html @desktop @widescreen
    Scenario: ...and stays in place while its rule is read, however long it is
      Given the following feature in "Example-Long.feature":
      ```gherkin
      Feature: Example: Long
        Rule: Three
          Background:
            Given these things:
              """
              - thing 1
              - thing 2
              - thing 3
              - thing 4
              - thing 5
              - thing 6
              - thing 7
              - thing 8
              - thing 9
              - thing 10
              - thing 11
              - thing 12
              - thing 13
              - thing 14
              - thing 15
              - thing 16
              - thing 17
              - thing 18
              - thing 19
              - thing 20
              - thing 21
              - thing 22
              - thing 23
              - thing 24
              """

          @api
          Scenario: Three
            When I do one thing

          @api
          Scenario: Three again
            When I do another thing
      ```
      When I click "Three again" in the "Index" region
      Then the "Three" rule's Background should be shown
      And the "Three" rule should end with its scenarios

    @html @desktop @widescreen
    Scenario: ...or says "No Background.", where there's none
      Given the following feature in "Example-Plain.feature":
      ```gherkin
      Feature: Example: Plain
        Rule: Three
          @api
          Scenario: Three
            When I do one thing
      ```
      When I click "Three" in the "Index" region
      Then "No Background." should be in the "Current Rule" region

    @html @desktop
    Scenario: ...or fills the screen
      When I click "Another" in the "Index" region
      And I click "Full screen" in the "Current Background" region
      Then the Background should fill the screen
      When I press Escape
      Then the Background should not fill the screen

  Rule: Reading below the Background

    Where the page is narrow, the Background sticks above the scenarios,
    collapsed, and opens to at most 5 lines.

    @html @tablet
    Scenario: Reading below the Background
      When I click "Another" in the "Index" region
      Then the Background should be above the scenarios
      And "Given a rule background" should not be in the "Current Background" region
      When I click "Background" in the "Current Background" region
      Then "Given a rule background" should be in the "Current Background" region
      And the Background should be at most 5 lines tall

    @html @mobile
    Scenario: ...which shows when it has more steps than fit
      Given the following feature in "Example-Long.feature":
      ```gherkin
      Feature: Example: Long
        Rule: Three
          Background:
            Given these things:
              """
              - thing 1
              - thing 2
              - thing 3
              - thing 4
              - thing 5
              - thing 6
              - thing 7
              - thing 8
              """

          @api
          Scenario: Three
            When I do one thing
      ```
      When I click "Three" in the "Index" region
      And I click "Background" in the "Current Background" region
      Then the Background should show there's more below

    @html @mobile
    Scenario: ...or fills the screen, on small screens too
      When I click "Another" in the "Index" region
      And I click "Full screen" in the "Current Background" region
      Then the Background should fill the screen

  Rule: Choosing where Backgrounds show

    The "Backgrounds" setting is "Automatic" at first: beside the scenarios where
    they fit, and collapsed above them elsewhere.

    @html @desktop @widescreen
    Scenario: Choosing where Backgrounds show
      When I click "Another" in the "Index" region
      And I choose "Collapsed" for the "Backgrounds" input in the "Settings" menu
      Then the Background should be above the scenarios
      And "Given a rule background" should not be in the "Current Background" region
      When I choose "Sidebar" for the "Backgrounds" input in the "Settings" menu
      Then the Background should be beside the scenarios

    @html @mobile @tablet
    Scenario: ...or expanded above them
      When I click "Another" in the "Index" region
      And I choose "Expanded" for the "Backgrounds" input in the "Settings" menu
      Then "Given a rule background" should be in the "Current Background" region

    @html @mobile
    Scenario: ...but not beside them on mobile devices
      When I click "Settings" in the "App bar" menu
      Then the "Sidebar" option should be disabled

    @html @nojs
    Scenario: ...but only with JavaScript
      When I click "Settings" in the "App bar" menu
      Then the "Backgrounds" input should be hidden

  Rule: Resizing the Background

    Beside the scenarios, a divider is between them and the Background, at 50% at
    first, the same in every rule.

    @html @desktop @widescreen
    Scenario: Resizing the Background
      When I click "Another" in the "Index" region
      And I press ArrowLeft on the divider
      Then the divider should be at 48%
      When I click "Two" in the "Index" region
      Then every rule's scenarios should be the same width
