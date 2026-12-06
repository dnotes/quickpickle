Feature: Example/Button/Gherkin

  The same scenarios as Button.feature.stories.md, written as a classic .feature file.
  With no front matter, the component is found from the file name.

  Background:
    Given the following arguments:
      | name     | control | default | options               |
      | primary  | boolean |         |                       |
      | disabled | boolean |         |                       |
      | type     | select  | button  | button, submit, reset |
      | children | text    | Button  |                       |

  Scenario: Default
    Then the component is rendered

  Scenario: Primary
    Given the component is "primary"
    When the component is rendered
    Then the "Button" button's class should include "primary"

  Scenario: Submit
    Given the component has a "type" of "submit"
    When the component is rendered
    Then the "Button" button's type should be "submit"

  @decorator:ClickCounter @fn:onclick
  Rule: Clicks

    Scenario: Clicks
      When the component is rendered
      And I click on the "Button" button
      Then the "Button" button should have a "click" count of 1

    Scenario: Disabled
      Given the component is "disabled"
      When the component is rendered
      Then the "Button" button should have a "disabled" attribute
      When I click on the "Button" button
      Then the "Button" button should have a "click" count of 0

  @decorator:BasicForm @fn:onclick
  Rule: Forms

    Scenario: Pressing Enter
      Given the component has a "type" of "submit"
      When the component is rendered
      And the "input" element is active
      And I type the "Enter" key
      Then the "Button" button should have a "click" count of 1
