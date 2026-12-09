@concurrent
Feature: Actions step definitions on a static page

  As a developer or tester
  I need to be sure that the step definitions work as promised

  Background: Load the example HTML page
    Given I load the file "tests/examples/example.html"

  Rule: Navigation must be supported

    Scenario: navigating forward and backward
      When I load the file "tests/examples/simple.html"
      Then the url should contain "simple.html"
      When I go back
      Then the url should contain "example.html"
      When I go forward
      Then the url should contain "simple.html"

  Rule: Interaction: Clicking must be supported

    Scenario: clicking on exact text
      When I click on "Text"
      Then the url should contain "#text"
      When I click on "Do CSS transitions affect Playwright awaits?"
      And I wait for 1000ms
      Then I should see "AI says:"

    Scenario: clicking on inexact text falls back to a partial match
      When I click on "Do CSS transitions"
      And I wait for 1000ms
      Then I should see "AI says:"

    @should-fail
    Scenario: clicking on hidden elements FAILS
      When I click on "Hidden item"

    @should-fail
    Scenario: clicking on invisible elements FAILS
      When I click on "Invisible item"

    Scenario: clicking on elements by css selector
      When I click the 'a[href="#faq"]' element
      Then the url should contain "faq"

    Scenario: clicking on elements by role
      When I click the "Image" link
      Then the url should contain "#image"

  Rule: Interaction: Focusing must be supported

    Scenario: focusing on exact text
      When I focus on "Text"
      Then the "Text" link should be focused

    @should-fail
    Scenario: focusing on hidden elements fails
      When I focus on "Do CSS transitions affect Playwright awaits?"

    @should-fail
    Scenario: focusing on non-selectable elements FAILS
      When I focus on "Item 1"

    @should-fail
    Scenario: focusing on inexact text that matches several elements FAILS
      When I focus on "List"

    Scenario: Focusing on elements by css selector should work
      When I focus the 'a[href="#faq"]' element
      Then the "FAQ" link should be focused

    Scenario: Focusing on elements by role should work
      When I focus the "Image" link
      Then the "Image" link should be focused

  Rule: Typing must be supported

    Scenario: Typing text into a textbox
      When for "name" I type "David Hunt"
      Then the value of "name" should be "David Hunt"
      When for the "name" textbox I type " Sam Ziegler"
      Then the value of the "name" textbox should be "David Hunt Sam Ziegler"

    Scenario: Navigating through links
      When I focus the "Lists" link
      Then the "Lists" link should be focused
      When I type the following keys: Tab Tab
      Then the "Form" link should be focused
      When I type the following keys: Shift+Tab
      Then the "Table" link should be focused

    Scenario: Navigating through form elements
      When I activate the "Name" textbox
      And I type the following keys: Tab Tab
      Then the "Message" textbox should be focused
      When I type the following keys: Shift+Tab
      Then the "Email" textbox should be focused

  Rule: Form entry must be supported

    @should-fail
    Scenario: filling a disabled field FAILS
      When for "From" I enter "anything"

    Scenario: Filling one textbox
      When for "Name" I fill in "David Hunt"
      Then the value of "Name" should be "David Hunt"
      When for "Name" I enter "Sam Ziegler"
      Then the value of "Name" should be "Sam Ziegler"
      When for "Name" I enter ""
      Then the value of "Name" should be ""

    Scenario: Filling a date field
      When for "Date" I fill in "2024-10-21"
      Then the value of "Date" should be "2024-10-21"

    Scenario: Filling a number field
      When for "Number" I enter "9"
      Then the value of "Number" should be "9"

    Scenario: Selecting an option
      When for "Color" I select "Red"
      Then the value of "Color" should be "red"
      When for "Color" I enter "- none -"
      Then the value of "Color" should be ""

    Scenario: Checking and unchecking a checkbox
      When I check "I agree"
      Then the "I agree" checkbox should be checked
      When I uncheck "I agree"
      Then the "I agree" checkbox should be unchecked
      When I uncheck "I agree"
      Then the "I agree" checkbox should be unchecked

    Scenario: Filling a checkbox with "on" and "off"
      When for "I agree" I enter "on"
      Then the "I agree" checkbox should be checked
      When for "I agree" I enter "off"
      Then the "I agree" checkbox should be unchecked

    Scenario: Checking a radio button
      When I check "later"
      Then the "later" radio should be checked
      And the "now" radio should be unchecked

    Scenario: Filling a whole form
      When I fill in the following fields:
        | Name | David Hunt |
        | Email | git@github.com |
        | Message | Hope this works! |
        | Date | 2024-11-01 |
        | Number | 493 |
        | Color: | blue |
        | later | true |
        | I agree | no |
      Then the value of "Name" should be "David Hunt"
      And the value of "Email" should contain "git"
      And the value of "Message" should be "Hope this works!"
      And the value of "Date" should be "2024-11-01"
      And the value of "Number" should be "493"
      And the value of "Color" should be "blue"
      And the "later" radio should be checked
      And the "I agree" checkbox should be unchecked

  Rule: Waiting must be supported

    Scenario: waiting for visible/hidden text works
      When I click on "Do CSS transitions affect Playwright awaits?"
      Then I should see "AI says:"
      When I click on "Do CSS transitions affect Playwright awaits?"
      Then I should NOT see "AI says:"

  Rule: Scrolling must be supported

    Scenario: Scrolling the full page
      When I scroll down
      Then the "HTML Test Page" heading should be outside the viewport
      When I scroll up
      Then the "HTML Test Page" heading should be inside the viewport

    @todo
    Scenario: Scrolling a particular div

  Rule: Screenshots must be supported

    Scenario: Taking a default screenshot
      When I take a screenshot
      Then the screenshot "Feature Actions step definitions on a static page_Taking a default screenshot_01.png" should exist--delete it

    Scenario: Taking a named screenshot
      When I take a screenshot named "pickles"
      Then the screenshot "pickles.png" should exist--delete it

    @nojs @js @sequential
    Scenario: Taking a default screenshot with exploded tags
      When I take a screenshot

    @webkit @mobile @desktop @nojs @js @slowmo @sequential @skip-ci
    Scenario: Taking a screenshot with lots of exploded tags
      When I take a screenshot named "temp"

    @sequential
    Scenario: Cleaning up the screenshots with exploded tags
      Then the screenshot "Feature Actions step definitions on a static page_Taking a default screenshot with exploded tags (concurrent,sequential,js)_01.png" should exist--delete it
      And the screenshot "Feature Actions step definitions on a static page_Taking a default screenshot with exploded tags (concurrent,sequential,nojs)_01.png" should exist--delete it

    @sequential @skip-ci
    Scenario: Cleaning up the screenshots with exploded tags
      And the screenshot "temp_(concurrent,slowmo,sequential,skip-ci,nojs,webkit,mobile).png" should exist--delete it
      And the screenshot "temp_(concurrent,slowmo,sequential,skip-ci,nojs,webkit,desktop).png" should exist--delete it
      And the screenshot "temp_(concurrent,slowmo,sequential,skip-ci,js,webkit,mobile).png" should exist--delete it
      And the screenshot "temp_(concurrent,slowmo,sequential,skip-ci,js,webkit,desktop).png" should exist--delete it

  @skip-ci @artifacts-todo
  Rule: Different browser sizes must be supported

    Background: load the simple file
      When I load the file "tests/examples/simple.html"

    @mobile
    Scenario: viewport size mobile
      Then the screenshot "viewport-size-mobile" should match

    @tablet
    Scenario: viewport size tablet
      When the browser size is "tablet"
      Then the screenshot "viewport-size-tablet" should match

    @desktop
    Scenario: viewport size desktop
      Then the screenshot "viewport-size-desktop" should match

    Scenario: viewport size widescreen
      When the browser size is widescreen
      Then the screenshot "viewport-size-widescreen" should match

    Scenario: viewport size custom 200x800
      When the browser size is 200 x 800
      Then the screenshot "viewport-size-200x800" should match

    Scenario: viewport size custom 500x800
      When the browser size is 500x800
      Then the screenshot "viewport-size-500x800" should match

  Rule: Network requests must be observable

    Scenario: a request made after a delay is waited for
      Given the API at "http://qp.test/api/items" returns status 201
      And I load the file "tests/examples/network.html"
      When I click "Load later"
      Then a GET request to "**/api/items" should have been made
      And a request to "**/api/items" should have returned 201
      And a GET request to "**/api/items" should have returned 201
      When I wait for a request to "api/items"
      Then I should see "loaded 201"

    Scenario: waiting for a request with a method
      Given the API at "http://qp.test/api/items" returns status 200
      And I load the file "tests/examples/network.html"
      When I click "Load later"
      And I wait for a GET request to "**/api/items"
      Then I should see "loaded 200"

    Scenario: a request made before the assertion step still counts
      Given the API at "http://qp.test/api/items" returns status 200
      And I load the file "tests/examples/network.html"
      When I click "Load now"
      And I wait for 300ms
      Then a request to "qp.test/api/items" should have been made

    Scenario: requests that weren't made
      Given the API at "http://qp.test/api/items" returns status 200
      And I load the file "tests/examples/network.html"
      When I click "Load now"
      And I wait for a request to "**/api/items"
      Then a request to "**/api/other" should not have been made
      And a POST request to "**/api/items" should not have been made
      And a request to "**/api/items" should not have returned 404
      And a GET request to "**/api/items" should not have returned 500

    @soft
    Scenario: a request that was made fails "should not"
      Given the API at "http://qp.test/api/items" returns status 200
      And I load the file "tests/examples/network.html"
      When I click "Load now"
      And I wait for a request to "**/api/items"
      Then a request to "**/api/items" should not have been made
      Then error 1 should contain "Expected no request like GET http://qp.test/api/items (200)"
      And clear error 1

    Scenario: a request that never happens fails within the default timeout, listing the requests made
      Given the API at "http://qp.test/api/items" returns status 200
      And I load the file "tests/examples/network.html"
      When I click "Load now"
      Then waiting for a POST request to "**/api/items" should fail within 2000ms with 'Requests made: GET http://qp.test/api/items (200)'

  Rule: Copy and paste must be supported

    @chromium
    Scenario: copying and pasting text between fields
      When for "Name" I enter "hello"
      And I select all in the "Name" textbox
      And I copy the selection
      And I click the "Message" textbox
      And I paste from the clipboard
      Then the value of the "Message" textbox should be "hello"
      And the clipboard should be "hello"

    @chromium
    Scenario: setting the clipboard and pasting it into a field
      When I copy "abc" to the clipboard
      And I paste the clipboard into the "Message" textbox
      Then the value of the "Message" textbox should be "abc"

    @chromium
    Scenario: cutting the selection
      When for "Name" I enter "hello"
      And I select all in the "Name" textbox
      And I cut the selection
      Then the value of the "Name" textbox should be ""
      And the clipboard should be "hello"

    @chromium
    Scenario: copying the text of an element, and comparing the clipboard
      Given I load the file "tests/examples/regions.html"
      When I copy the text in the "Billing" heading
      Then the clipboard should be "Billing"
      And the clipboard should contain "ill"
      And the clipboard should start with "Bil"
      And the clipboard should end with "ing"
      And the clipboard should not be "Bill"
      And the clipboard should not contain "Shipping"

    @chromium
    Scenario: selecting the whole page
      Given I load the file "tests/examples/regions.html"
      When I select all
      And I copy the selection
      Then the clipboard should contain "Billing only text"
      And the clipboard should contain "Shipping only text"

    @chromium @soft
    Scenario: the clipboard comparison fails with the text it found
      When I copy "abc" to the clipboard
      Then the clipboard should be "abcd"
      Then error 1 should contain 'Expected the clipboard to be "abcd", but it was "abc"'
      And clear error 1

    @firefox @soft @skip-ci
    Scenario: the clipboard steps give a clear error outside Chromium
      When I copy "abc" to the clipboard
      Then error 1 should contain "The clipboard steps are only supported in Chromium, not in firefox."
      And clear error 1

  Rule: Different kinds of clicks must be supported

    Scenario: single, double, triple, right and middle clicks
      Given I load the file "tests/examples/clicks.html"
      When I click the "Target" button
      Then I should see "click:0:1"
      When I double-click the "Target" button
      Then I should see "dblclick:0:2"
      When I triple-click the "Target" button
      Then I should see "click:0:3"
      When I right-click the "Target" button
      Then I should see "contextmenu:2"
      When I middle-click the "Target" button
      Then I should see "auxclick:1:1"

    Scenario: clicks with modifier keys
      Given I load the file "tests/examples/clicks.html"
      When I Shift-click the "Target" button
      Then I should see "click:0:1:shift"
      When I Alt-Shift-double-click "Target"
      Then I should see "dblclick:0:2:shift:alt"

    Scenario: kinds of clicks work on text targets, and the earlier verbs still work
      Given I load the file "tests/examples/clicks.html"
      When I double-click "Target"
      Then I should see "dblclick:0:2"
      When I tap "Target"
      Then I should see "click:0:1"
      When I press on the "Target" button
      Then I should see "click:0:1"
      When I click on "Target"
      Then I should see "click:0:1"

  Rule: Steps can look at one region of the page

    Scenario: lookups are scoped to the region
      Given I load the file "tests/examples/regions.html"
      And I look at the "Billing" region
      When I click the "Save" button
      And for "Name" I enter "Ada"
      Then I should see "Billing only text"
      And I should not see "Shipping only text"
      And the value of "Name" should be "Ada"
      When I look at the full page
      Then I should see "billing saved"

    Scenario: regions can be nested
      Given I load the file "tests/examples/regions.html"
      And I look at the "Billing" region
      And I look at the "Card" article
      When I click the "Home" link
      And I look at the full page
      Then I should see "card home"

    @soft
    Scenario: the full page is ambiguous again after looking at a region
      Given I load the file "tests/examples/regions.html"
      And I look at the "Shipping" region
      And I look at the full page
      When I click the "Save" button
      Then error 1 should contain "strict mode violation"
      And clear error 1

    @soft
    Scenario: failures name the region
      Given I load the file "tests/examples/regions.html"
      And I look at the "Shipping" region
      Then I should see "Billing only text"
      Then error 1 should contain 'was unexpectedly not present in the "Shipping" region'
      And clear error 1

    Scenario: screenshots, page assertions and world.fullPage while looking at a region
      Given I load the file "tests/examples/regions.html"
      And I look at the "Billing" region
      Then a screenshot of world.page should be smaller than one of the full page
      And world.page should still work with Playwright's page assertions
      And world.fullPage should find "Shipping only text"

    Scenario: the region belongs to one identity
      Given I load the file "tests/examples/regions.html"
      And I look at the "Billing" region
      When I am a user "other"
      Then I should see "Shipping only text"

    Scenario: inline steps look at a region for one step only
      Given I load the file "tests/examples/regions.html"
      When I click the "Save" button in the "Shipping" region
      Then I should see "shipping saved"
      When I click "Home" in the "Billing" region
      Then I should see "card home"
      And "Address" should be in the "Billing" region
      And "Shipping only text" should not be in the "Billing" region
      And a "Home" link should be in the "Card" article
      And a "Save" button should not be in the "Card" article
      When I enter "Grace" in the "Name" input in the "Shipping" region
      And I look at the "Shipping" region
      Then the value of "Name" should be "Grace"

    Scenario: entering, selecting and choosing, as the spec says it
      Given I load the file "tests/examples/regions.html"
      When I enter "Ada" in the "Name" input in the "Billing" region
      And I choose "Grace" for the "Name" textbox on the "Shipping" region
      And I look at the "Billing" region
      Then the value of "Name" should be "Ada"
      When I look at the full page
      And I look at the "Shipping" region
      Then the value of "Name" should be "Grace"

  Rule: Names, labels and placeholders prefer an exact match when several elements match

    Scenario: an exact accessible name wins over partial ones
      Given I load the file "tests/examples/names.html"
      When I click the "Save" button
      Then I should see "saved"
      And I should not see "draft saved"
      And I should see the "Save" button
      And the "Save" button should be enabled

    Scenario: an exact label or placeholder wins over partial ones
      Given I load the file "tests/examples/names.html"
      When for "Name" I enter "Ada"
      And for "Search" I enter "pickles"
      Then the value of "Name" should be "Ada"
      And the value of "Name (optional)" should not contain "Ada"
      And the value of "Search" should be "pickles"
      And the value of "Search users" should not contain "pickles"

    Scenario: an exact element text wins over partial ones
      Given I load the file "tests/examples/names.html"
      Then the "button" element with the text "Save" should be enabled

    Scenario: a partial name is still used when there is no exact match
      Given I load the file "tests/examples/names.html"
      When I click the "Save changes" button
      Then I should see "changes saved"

    @should-fail
    Scenario: two exact matches are still ambiguous
      Given I load the file "tests/examples/names.html"
      When I click the "Duplicate" button

  Rule: Clicking text prefers an exact match, but falls back to a partial one

    Scenario: an exact match wins over partial matches, even when it renders later
      Given I load the file "tests/examples/exact-wins.html"
      When I click "Save"
      Then I should see "saved"
      And I should not see "draft saved"

    Scenario: a case-insensitive partial match is used when there is no exact match
      Given I load the file "tests/examples/exact-wins.html"
      When I click "save changes"
      Then I should see "changes saved"

    Scenario: focusing text uses the same rule
      Given I load the file "tests/examples/exact-wins.html"
      When I focus "save changes"
      Then the "Save changes now" button should be focused

    @soft
    Scenario: no exact or partial match gives a clear error
      Given I load the file "tests/examples/exact-wins.html"
      When I click "Delete"
      Then error 1 should contain 'No element with the text "Delete" was found (exact or partial match).'
      And clear error 1
