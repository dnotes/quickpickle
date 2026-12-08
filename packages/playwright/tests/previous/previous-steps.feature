Feature: The deprecated steps from before 2.0

  Each runs alongside the standard steps, and only the sentences they no longer accept reach these.

  Background:
    Given I load the file "tests/examples/previous.html"

  Rule: They warn with their replacement

    Scenario: a warning says what to use instead
      Given console warnings are captured
      When I wait 0.01 seconds
      Then a console warning should contain 'Deprecated step: "I wait 0.01 seconds". Use: I wait 1000ms.'
      And a console warning should contain 'Migrating to 2.0'

  Rule: Standard sentences don't reach them

    Scenario: a standard step runs instead, with no warning
      Given console warnings are captured
      Then I should see "Some text"
      And the "Save" button should be enabled
      And there should be no console warnings

  Rule: Navigation

    Scenario: going places
      Given I am on the front page
      Then the url should equal "about:blank"
      When I load the file "tests/examples/previous.html"
      And I am on "about:blank"
      And I visit "about:blank"
      And I navigate to "about:blank"
      Then the url should include "blank"
      When I go back
      And I go forwards
      Then the url should include "blank"

  Rule: Clicking and focusing

    Scenario: clicking
      When I click on "On"
      Then the text "clicked" should be visible
      When I tap the "On" button
      And I double click "On"
      And I press the "Save" button in the "Billing" region
      Then I should see "billing saved" on the page

    Scenario: focusing
      When I focus on "Link"
      Then a "Link" link should be active
      When I activate the "Name" textbox
      Then the "Name" textbox should be active
      And the "Link" link should be blurred

  Rule: Typing and forms

    Scenario: typing
      When for "Name" I type "Ada"
      And for the "Bio" textbox I type "Hello"
      Then the value of "Name" should be "Ada"
      And the value of the "Bio" textbox should include "Hello"
      And the value of "Name" should NOT be "Grace"
      And the value of the "Bio" textbox should not equal "Goodbye"

    Scenario: pressing keys
      When I activate the "Name" textbox
      And I type the following keys: Tab
      Then the "Bio" textbox should be focused
      When for "Name" I type the following keys: A
      Then the value of "Name" should be "A"
      When for the "Bio" textbox I type the following keys: B
      Then the value of "Bio" should be "B"

    Scenario: entering
      When for "Name" I enter "Ada"
      And for the "Bio" textbox I fill in "Hello"
      And for "Color" I select "Blue"
      And for "Street" in the "Billing" region I enter "Main"
      Then the value of "Name" should be "Ada"
      And the value of "Bio" should contain "Hello"
      And the value of "Color" should be "Blue"
      And the value of "Street" should be "Main"

    Scenario: entering long text
      When for "Bio" I enter the following:
        """
        Hello
        """
      Then the value of "Bio" should be "Hello"
      When for the "Bio" textbox I enter the following:
        """
        Goodbye
        """
      Then the value of "Bio" should be "Goodbye"

    Scenario: entering a whole form
      When I fill in the following fields:
        | Name | Ada |
        | Bio | Hello |
      Then the value of "Name" should be "Ada"
      When I fill in the following fields:
        | Name | textbox | Grace |
      Then the value of "Name" should be "Grace"

    Scenario: checking
      When I check "Agree"
      Then the "Agree" checkbox should be checked
      When I uncheck "Agree"
      Then the "Agree" checkbox should be unchecked

  Rule: Copy and paste

    @chromium
    Scenario: copying
      When for "Name" I enter "Ada"
      And I activate the "Name" textbox
      And I select all the text
      And I copy
      And I activate the "Bio" textbox
      And I paste
      Then the value of "Bio" should be "Ada"
      When I select all the text in the "Name" textbox
      And I copy
      Then the clipboard should contain "Ada"

  Rule: Waiting

    Scenario: waiting for things
      When I click the "On" button
      And I wait for "Later" to be attached
      And I wait for the "On" button to be attached
      And I wait for 1ms
      And I wait for 0.01 second

    Scenario: waiting for requests
      Given the API at "**/api/items" returns status 201
      And I load the file "tests/examples/network.html"
      When I click "Save"
      And I wait for the request to "api/items" to finish
      Then a request to "**/api/items" should have returned status 201

  Rule: Scrolling and browser size

    Scenario: scrolling
      When I scroll down 100px
      And I scroll down 100 pixels

    Scenario: browser size
      When the browser size is set to 800 x 600
      Then the browser size should be 800 x 600
      When the browser size is set to desktop
      Then the browser size should be 1920 x 1080

  Rule: Screenshots

    Scenario: taking and comparing
      Given I load the file "tests/examples/simple.html"
      When take a screenshot
      And take a screenshot of the "Simple" heading
      And I take a screenshot named "previous-page"
      And I take a screenshot of the "Simple" heading named "previous-heading"
      Then the screenshot "previous-page" should match
      And screenshot "previous-heading" of the "Simple" heading should match

  Rule: Text and elements

    Scenario: text
      Then I should see "Some text" on the page
      And I should not see "Nothing like this" on the page
      And the text "Some text" should be visible on the page
      And the text "Nothing like this" should NOT be visible
      And I should see "Address" in the "Billing" region
      And I should not see "Elsewhere" in the "Billing" region

    Scenario: elements in a region
      Then I should see a "Home" link in the "Billing" region
      And I should not see a "Home" link in the "Other" region

    Scenario: elements with text
      Then I should see an "h1" element with text "Heading"
      And I should not see an "h1" element with the text "Nothing like this"
      And the "h1" element with the text "Heading" should be visible
      And the "button" element with the text "On" should be enabled
      And the "button" element with the text "Off" should be disabled
      And the "[role=checkbox]" element with the text "Yes" should be checked
      And the "[role=checkbox]" element with the text "No" should be unchecked
      And the "h1" element with the text "Heading" should be inside the viewport
      And the "a" element with the text "Far" should be outside the viewport
      And the "a" element with the text "Link" should be unfocused
      When I focus on "Link"
      Then the "a" element with the text "Link" should be focused

    Scenario: states
      Then the "#later" element should be invisible
      And the "Heading" heading should be inside the viewport
      And the "Far" link should be outside the viewport

  Rule: Metatags, the browser and requests

    Scenario: metatags
      Then the meta tag "viewport" should contain "width"
      And the metatag "viewport" should NOT be "width"
      And the "viewport" meta tag should include "width"
      And the "viewport" meta tag should not equal "width"

    Scenario: the url and user agent
      Then the url should include "previous.html"
      And the user agent string should contain "Mozilla"
      And the user agent string should not contain "Netscape"

  Rule: Identities, regions and the clipboard, from before {browser}

    Scenario: looking at a region
      Given I am looking at the "Billing" region
      Then I should see "Address"
      Given I am looking at the full page
      Then I should see "Elsewhere"

    @chromium
    Scenario: setting the clipboard
      Given the clipboard contains "Ann"
      Then the clipboard should be "Ann"
