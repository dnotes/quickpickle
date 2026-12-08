@concurrent
Feature: Outcome step definitions on a static page

  As a developer or tester
  I need to be sure that the step definitions work as promised

  Background: Load the example HTML page
    Given I load the "tests/examples/example.html" file

  Scenario: test if text is visible when a single element matches
    Then I should see "Item 1"
    And I should see "Item 1"

  Scenario: test if text is visible when multiple elements match
    Then I should see "Image"
    And I should see "Image"

  Scenario: test that text is not visible
    Then I should not see "FWAH!!!"
    And I should not see "FWAH!!!"

  Scenario: test that elements are visible with name and role
    Then I should see an "Email:" textbox
    And I should see a "Form" heading

  Scenario: test that elements are visible with inexact name and role
    Then I should see an "orm" heading

  Scenario: test that elements are not visible
    Then I should not see a "FWAH!!!" textbox

  Scenario: test that an element hidden with display:none is not visible
    Then I should not see "Hidden item"

  Scenario: test that an element hidden with visibility:hidden is not visible
    Then I should not see "Invisible item"

  Scenario: test that elements matching text are visible
    Then "HTML Test Page" should be in an "h1" element
    And "First item" should be in an "li" element

  Scenario: test that elements matching text are not visible
    Then "FWAH!!!" should NOT be in an "h1" element
    And "FWEEE!!!" should NOT be in an "fwah" element

  @screenshot
  Scenario: The After hook has to still have a browser
    Given I load the "tests/examples/simple.html" file

  Rule: All of the ways of addressing an element should be tested

    Example: it works to address an element with css selector
      Then a "textarea#message" element should be visible
      And an 'input[type="submit"]' element should be visible
      And a "ul>li" element should be visible
      And a "li.hidden" element should be hidden

    @should-fail
    Example: it FAILS to address an element with a css selector AND a role other than "element"
      Then a "ul>li" listitem should be visible

    Example: it works to address an element with name and role
      Then an "XKCD Comic" img should be visible
      And a "message" textbox should be visible
      And a "lists" link should be visible

    Example: it works to address a hidden element with name and role
      Then a "Hidden item" listitem should be hidden
      And a hidden "Hidden item" listitem should exist

    Example: it works to address an element with css selector and text
      Then "2928" should be in the 'a[href="https://xkcd.com/2928"]' element
      And "Hidden item" should not be on the page

  Rule: Testing for invisible elements should be possible

    Scenario: "I should not see" does not ensure presence of invisible elements
      Then "nothing" should not be in an "li.absent" element

    Scenario: "the {string} should be hidden" passes when elements are present and invisible
      Then the "li.hidden" element should be hidden

    Scenario: "the {string} should be hidden" passes when elements are not present
      Then the "li.imaginary" element should be hidden

    @should-fail
    Scenario: "a hidden {string} should exist" FAILS when elements are not present
      Then a hidden "li.imaginary" element should exist

  Rule: Failure messages should keep Playwright's details

    @soft
    Scenario: a missing text reports the locator and timeout
      Then I should see "FWAH!!!"
      Then error 1 should contain 'The text "FWAH!!!" was unexpectedly not present.'
      And error 1 should contain "Locator:"
      And error 1 should contain "Timeout"
      And error 1 should NOT contain "Call log"
      And error 1 should have the Playwright error as its cause
      And clear error 1

    @soft
    Scenario: an unexpectedly present element reports the locator
      Then "Item 1" should not be in an "li" element
      Then error 1 should contain 'was unexpectedly present in the "li" element.'
      And error 1 should contain "Locator:"
      And error 1 should have the Playwright error as its cause
      And clear error 1

  Rule: Testing for disabled / enabled state should be possible

    Scenario: test that elements are disabled
      Then the "From" textbox should be disabled

    Scenario: test that elements are enabled
      Then the "Email" textbox should be enabled

  Rule: Testing for checked / unchecked state should be possible

    Scenario: Checking a checkbox
      Then the "I agree" checkbox should be unchecked
      When I click the "I agree" checkbox
      Then the "I agree" checkbox should be checked

    Scenario: Checking a radio button
      Then the "now" radio should be checked
      When I click the "later" radio
      Then the "now" radio should be unchecked
      And the "later" radio should be checked

  Rule: Testing for focused / unfocused state should be possible

    Scenario: navigating through the form
      When I click the "Name" textbox
      Then the "Name" textbox should be focused
      When I focus the "Email" textbox
      Then the "Name" textbox should be unfocused
      And the "Email" textbox should be focused
      When I press Tab
      Then the "Email" textbox should be unfocused
      And the "Message" textbox should be focused

  Rule: Testing for form input values should be possible

    Scenario: default values should be available
      Then the "From" textbox should be "example@example.com"
      And the "From" textbox should contain "example"
      And the "From" textbox should not contain "FWAH!"
      And the "From" textbox should NOT be "example"
      And the "From" input should contain "example"
      And the "From" input should NOT be "example"

    Scenario: date values
      Then the "Date" textbox should be "2024-10-19"
      When I enter "2024-11-19" in the "Date" input
      Then the "Date" textbox should be "2024-11-19"

  Rule: Testing for metatags should be possible

    Scenario: testing the page title
      Then the title should be "HTML Test Page"
      And the title should not contain "FWAH!"
      Then the title should be "HTML Test Page"
      And the title should not contain "FWAH!"

    Scenario: testing the meta:viewport
      Then the "viewport" metatag should contain "width=device-width"
      And the "viewport" metatag should NOT be "width=device-width"
      Then the "viewport" metatag should contain "width=device-width"
      And the "viewport" metatag should NOT be "width=device-width"

  Rule: Accessibility testing should be possible

    Scenario: passing accessibility tests
      Then all accessibility tests should pass

    @soft
    Scenario: failing accessibility tests
      Given I load the "tests/examples/simple.html" file
      When all accessibility tests should pass
      Then error 1 should contain "All page content should be contained by landmarks"
      And clear error 1

    @soft
    Scenario: accessibility tests can be excluded
      Given the following world config:
        ```yaml
        accessibilityExcludes:
          - h1
          - p
        ```
      Given I load the "tests/examples/simple.html" file
      When all accessibility tests should pass
      Then error 1 should NOT contain "All page content should be contained by landmarks"
      And clear error 1
