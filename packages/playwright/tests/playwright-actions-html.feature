@concurrent
Feature: Actions step definitions on a static page

  As a developer or tester
  I need to be sure that the step definitions work as promised

  Background: Load the example HTML page
    Given I load the "tests/examples/example.html" file

  Rule: Navigation must be supported

    Scenario: navigating forward and backward
      When I load the "tests/examples/simple.html" file
      Then the url should contain "simple.html"
      When I go back
      Then the url should contain "example.html"
      When I go forward
      Then the url should contain "simple.html"

  Rule: Interaction: Clicking must be supported

    Scenario: clicking on exact text
      When I click "Text"
      Then the url should contain "#text"
      When I click "Do CSS transitions affect Playwright awaits?"
      And I wait 1000ms
      Then I should see "AI says:"

    Scenario: clicking on inexact text falls back to a partial match
      When I click "Do CSS transitions"
      And I wait 1000ms
      Then I should see "AI says:"

    @should-fail
    Scenario: clicking on hidden elements FAILS
      When I click "Hidden item"

    @should-fail
    Scenario: clicking on invisible elements FAILS
      When I click "Invisible item"

    Scenario: clicking on elements by css selector
      When I click the 'a[href="#faq"]' element
      Then the url should contain "faq"

    Scenario: clicking on elements by role
      When I click the "Image" link
      Then the url should contain "#image"

  Rule: Interaction: Focusing must be supported

    Scenario: focusing on a link by its exact name
      When I focus the "Text" link
      Then the "Text" link should be focused

    @should-fail
    Scenario: focusing on hidden elements fails
      When I focus the "Do CSS transitions affect Playwright awaits?" heading

    @should-fail
    Scenario: focusing on non-selectable elements FAILS
      When I focus the "Item 1" listitem

    @should-fail
    Scenario: focusing on an inexact name that matches several elements FAILS
      When I focus the "List" heading

    Scenario: Focusing on elements by css selector should work
      When I focus the 'a[href="#faq"]' element
      Then the "FAQ" link should be focused

    Scenario: Focusing on elements by role should work
      When I focus the "Image" link
      Then the "Image" link should be focused

  Rule: Typing must be supported

    Scenario: Typing text into a textbox
      When I type "David Hunt" in the "name" input
      Then the "name" input should be "David Hunt"
      When I type " Sam Ziegler" in the "name" textbox
      Then the "name" textbox should be "David Hunt Sam Ziegler"

    Scenario: Navigating through links
      When I focus the "Lists" link
      Then the "Lists" link should be focused
      When I press Tab Tab
      Then the "Form" link should be focused
      When I press Shift+Tab
      Then the "Table" link should be focused

    Scenario: Navigating through form elements
      When I focus the "Name" textbox
      And I press Tab Tab
      Then the "Message" textbox should be focused
      When I press Shift+Tab
      Then the "Email" textbox should be focused

  Rule: Form entry must be supported

    @should-fail
    Scenario: filling a disabled field FAILS
      When I enter "anything" in the "From" input

    Scenario: Filling one textbox
      When I enter "David Hunt" in the "Name" input
      Then the "Name" input should be "David Hunt"
      When I enter "Sam Ziegler" in the "Name" input
      Then the "Name" input should be "Sam Ziegler"
      When I enter "" in the "Name" input
      Then the "Name" input should be ""

    Scenario: Filling a date field
      When I enter "2024-10-21" in the "Date" input
      Then the "Date" input should be "2024-10-21"

    Scenario: Filling a number field
      When I enter "9" in the "Number" input
      Then the "Number" input should be "9"

    Scenario: Selecting an option
      When I enter "Red" in the "Color" input
      Then the "Color" input should be "red"
      When I enter "- none -" in the "Color" input
      Then the "Color" input should be ""

    Scenario: Checking and unchecking a checkbox
      When I check the "I agree" input
      Then the "I agree" checkbox should be checked
      When I uncheck the "I agree" input
      Then the "I agree" checkbox should be unchecked
      When I uncheck the "I agree" input
      Then the "I agree" checkbox should be unchecked

    Scenario: Filling a checkbox with "on" and "off"
      When I enter "on" in the "I agree" input
      Then the "I agree" checkbox should be checked
      When I enter "off" in the "I agree" input
      Then the "I agree" checkbox should be unchecked

    Scenario: Checking a radio button
      When I check the "later" input
      Then the "later" radio should be checked
      And the "now" radio should be unchecked

    Scenario: Filling a whole form
      When I enter the following:
        | Name | input | David Hunt |
        | Email | input | git@github.com |
        | Message | input | Hope this works! |
        | Date | input | 2024-11-01 |
        | Number | input | 493 |
        | Color: | input | blue |
        | later | input | true |
        | I agree | input | no |
      Then the "Name" input should be "David Hunt"
      And the "Email" input should contain "git"
      And the "Message" input should be "Hope this works!"
      And the "Date" input should be "2024-11-01"
      And the "Number" input should be "493"
      And the "Color" input should be "blue"
      And the "later" radio should be checked
      And the "I agree" checkbox should be unchecked

  Rule: Waiting must be supported

    Scenario: waiting for visible/hidden text works
      When I click "Do CSS transitions affect Playwright awaits?"
      Then I should see "AI says:"
      When I click "Do CSS transitions affect Playwright awaits?"
      Then I should NOT see "AI says:"

  Rule: Scrolling must be supported

    Scenario: Scrolling the full page
      When I scroll down
      Then the "HTML Test Page" heading should be out of the viewport
      When I scroll up
      Then the "HTML Test Page" heading should be in the viewport

    @todo
    Scenario: Scrolling a particular div

  Rule: Screenshots must be supported

    Scenario: Taking a default screenshot
      When I take a screenshot
      Then the screenshot "Feature Actions step definitions on a static page_Taking a default screenshot_01.png" should exist--delete it

    Scenario: Taking a named screenshot
      When I take a "pickles" screenshot
      Then the screenshot "pickles.png" should exist--delete it

    @nojs @js @sequential
    Scenario: Taking a default screenshot with exploded tags
      When I take a screenshot

    @webkit @mobile @desktop @nojs @js @slowmo @sequential @skip-ci
    Scenario: Taking a screenshot with lots of exploded tags
      When I take a "temp" screenshot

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
      When I load the "tests/examples/simple.html" file

    @mobile
    Scenario: viewport size mobile
      Then the "viewport-size-mobile" screenshot should match

    @tablet
    Scenario: viewport size tablet
      When the browser size is tablet
      Then the "viewport-size-tablet" screenshot should match

    @desktop
    Scenario: viewport size desktop
      Then the "viewport-size-desktop" screenshot should match

    Scenario: viewport size widescreen
      When the browser size is widescreen
      Then the "viewport-size-widescreen" screenshot should match

    Scenario: viewport size custom 200x800
      When the browser size is 200 x 800
      Then the "viewport-size-200x800" screenshot should match

    Scenario: viewport size custom 500x800
      When the browser size is 500x800
      Then the "viewport-size-500x800" screenshot should match

  Rule: Network requests must be observable

    Scenario: a request made after a delay is waited for
      Given the API at "http://qp.test/api/items" returns status 201
      And I load the "tests/examples/network.html" file
      When I click "Load later"
      Then a GET request to "**/api/items" should have been made
      And a request to "**/api/items" should have returned 201
      When I wait for a request to "api/items"
      Then I should see "loaded 201"

    Scenario: a request made before the assertion step still counts
      Given the API at "http://qp.test/api/items" returns status 200
      And I load the "tests/examples/network.html" file
      When I click "Load now"
      And I wait 300ms
      Then a request to "qp.test/api/items" should have been made

    Scenario: a request that never happens fails within the default timeout, listing the requests made
      Given the API at "http://qp.test/api/items" returns status 200
      And I load the "tests/examples/network.html" file
      When I click "Load now"
      Then waiting for a POST request to "**/api/items" should fail within 2000ms with 'Requests made: GET http://qp.test/api/items (200)'

  Rule: Copy and paste must be supported

    @chromium
    Scenario: copying and pasting text between fields
      When I enter "hello" in the "Name" input
      And I select all in the "Name" textbox
      And I copy the selection
      And I click the "Message" textbox
      And I paste from the clipboard
      Then the "Message" textbox should be "hello"
      And the clipboard should contain "hello"

    @chromium
    Scenario: setting the clipboard and pasting it
      Given I copy "abc" to the clipboard
      When I click the "Message" textbox
      And I paste from the clipboard
      Then the "Message" textbox should be "abc"

    @firefox @soft @skip-ci
    Scenario: the clipboard steps give a clear error outside Chromium
      Given I copy "abc" to the clipboard
      Then error 1 should contain "The clipboard steps are only supported in Chromium, not in firefox."
      And clear error 1

  Rule: Different kinds of clicks must be supported

    Scenario: single, double, triple, right and middle clicks
      Given I load the "tests/examples/clicks.html" file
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

    Scenario: kinds of clicks work on text targets, and the old verbs still work
      Given I load the "tests/examples/clicks.html" file
      When I double-click "Target"
      Then I should see "dblclick:0:2"
      When I click "Target"
      Then I should see "click:0:1"
      When I click the "Target" button
      Then I should see "click:0:1"

  Rule: Steps can look at one region of the page

    Scenario: lookups are scoped to the region
      Given I load the "tests/examples/regions.html" file
      And I look at the "Billing" region
      When I click the "Save" button
      And I enter "Ada" in the "Name" input
      Then I should see "Billing only text"
      And I should not see "Shipping only text"
      And the "Name" input should be "Ada"
      When I look at the full page
      Then I should see "billing saved"

    Scenario: regions can be nested
      Given I load the "tests/examples/regions.html" file
      And I look at the "Billing" region
      And I look at the "Card" article
      When I click the "Home" link
      And I look at the full page
      Then I should see "card home"

    @soft
    Scenario: the full page is ambiguous again after looking at a region
      Given I load the "tests/examples/regions.html" file
      And I look at the "Shipping" region
      And I look at the full page
      When I click the "Save" button
      Then error 1 should contain '2 "Save" buttons match'
      And clear error 1

    @soft
    Scenario: failures name the region
      Given I load the "tests/examples/regions.html" file
      And I look at the "Shipping" region
      Then I should see "Billing only text"
      Then error 1 should contain 'was unexpectedly not present in the "Shipping" region'
      And clear error 1

    Scenario: screenshots, page assertions and world.fullPage while looking at a region
      Given I load the "tests/examples/regions.html" file
      And I look at the "Billing" region
      Then a screenshot of world.page should be smaller than one of the full page
      And world.page should still work with Playwright's page assertions
      And world.fullPage should find "Shipping only text"

    Scenario: the region belongs to one identity
      Given I load the "tests/examples/regions.html" file
      And I look at the "Billing" region
      When I am other
      Then I should see "Shipping only text"

    Scenario: inline steps look at a region for one step only
      Given I load the "tests/examples/regions.html" file
      When I click the "Save" button in the "Shipping" region
      Then I should see "shipping saved"
      And "Address" should be in the "Billing" region
      And "Shipping only text" should not be in the "Billing" region
      And the "Home" link should be in the "Card" article
      And the "Save" button should not be in the "Card" article
      When I enter "Grace" in the "Name" input in the "Shipping" region
      And I look at the "Shipping" region
      Then the "Name" input should be "Grace"

  Rule: Names, labels and placeholders prefer an exact match when several elements match

    Scenario: an exact accessible name wins over partial ones
      Given I load the "tests/examples/names.html" file
      When I click the "Save" button
      Then I should see "saved"
      And I should not see "draft saved"
      And I should see the "Save" button
      And the "Save" button should be enabled

    Scenario: an exact label or placeholder wins over partial ones
      Given I load the "tests/examples/names.html" file
      When I enter "Ada" in the "Name" input
      And I enter "pickles" in the "Search" input
      Then the "Name" input should be "Ada"
      And the "Name (optional)" input should not contain "Ada"
      And the "Search" input should be "pickles"
      And the "Search users" input should not contain "pickles"

    Scenario: an exact element text wins over partial ones
      Given I load the "tests/examples/names.html" file
      Then the "Save" button should be enabled

    Scenario: a partial name is still used when there is no exact match
      Given I load the "tests/examples/names.html" file
      When I click the "Save changes" button
      Then I should see "changes saved"

    @should-fail
    Scenario: two exact matches are still ambiguous
      Given I load the "tests/examples/names.html" file
      When I click the "Duplicate" button

  Rule: Clicking text prefers an exact match, but falls back to a partial one

    Scenario: an exact match wins over partial matches, even when it renders later
      Given I load the "tests/examples/exact-wins.html" file
      When I click "Save"
      Then I should see "saved"
      And I should not see "draft saved"

    Scenario: a case-insensitive partial match is used when there is no exact match
      Given I load the "tests/examples/exact-wins.html" file
      When I click "save changes"
      Then I should see "changes saved"

    Scenario: focusing uses the same rule
      Given I load the "tests/examples/exact-wins.html" file
      When I focus the "save changes" button
      Then the "Save changes now" button should be focused

    @soft
    Scenario: no exact or partial match gives a clear error
      Given I load the "tests/examples/exact-wins.html" file
      When I click "Delete"
      Then error 1 should contain 'No element with the text "Delete" was found (exact or partial match).'
      And clear error 1

  Rule: A checkbox has to be told clearly

    @should-fail
    Scenario: a word that means neither is an error
      When I enter "banana" in the "I agree" input
