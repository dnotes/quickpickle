@concurrent
Feature: Basic tests of Playwright browser and steps

  Scenario: Getting a remote page
    Given I go to "https://xkcd.com/2928/"
    Then I should see "Software Testing Day"

  Scenario: Getting a local page
    Given I load the file "tests/examples/example.html"
    Then I should see an "h1" element with text "HTML Test Page"

  Scenario: Clicking on links
    Given I load the file "tests/examples/example.html"
    When I click on the "Form" link
    Then the url should contain "#form"
    When I click on "Message:"
    Then the "textarea" element should be focused

  @concurrent
  Rule: Playwright should support testing with multiple browsers

    @chromium
    Example: Running chromium tests
      Then the browser should be "chromium"

    @firefox @skip-ci
    Example: Running firefox tests
      Then the browser should be "firefox"

    @webkit @skip-ci
    Example: Running webkit tests
      Then the browser should be "webkit"

    @chromium
    Example: Checking the real user agent string
      Given I load the file "tests/examples/example.html"
      Then the user agent string should contain "Chrome"
      And the user agent string should not contain "Firefox"

    @chromium @sequential
    Example: The old "user agent" step still works, but is deprecated
      Given console warnings are captured
      Then the user agent should be "chromium"
      And a console warning should contain 'Use \'the browser should be "chromium"\' instead'

  Rule: It should be possible to set a tag and see the browser with slowMo

    @browser @slowmo @skip-ci
    Example: Opening a page
      When I load the file "tests/examples/example.html"
      Then I should see an "h1" element with text "HTML Test Page"

  @sequential @skip-ci @artifacts-todo
  Rule: Visual regression testing must be supported
    
    Example: Passing visual regression test
      When I load the file "tests/examples/simple.html"
      Then the screenshot should match

    Example: Passing named visual regression test
      When I load the file "tests/examples/simple.html"
      Then the screenshot "visual-regression-simple-page" should match

    Example: Passing visual regression test of an element
      When I load the file "tests/examples/example.html"
      Then the screenshot of the "XKCD Comic" img should match

    Example: Passing named visual regression test of an element
      When I load the file "tests/examples/example.html"
      Then the screenshot "visual-regression-faq-section" of the "#faq" element should match

    @soft
    Example: Failing visual regression test
      When I load the file "tests/examples/example.html"
      Then the screenshot "visual-regression-simple-page.png.diff.png" should not exist
      And the screenshot "visual-regression-simple-page.png.actual.png" should not exist
      And the screenshot "visual-regression-simple-page" should match
      Then error 1 should contain "expected: w:"
      And clear error 1

    Scenario: Delete the visual regression failure file
      # the diff screenshot should not exist because the images are different sizes, so no diff gets created
      Then the screenshot "visual-regression-simple-page.png.diff.png" should not exist
      And the screenshot "visual-regression-simple-page.png.actual.png" should exist--delete it

  @sequential @skip-ci @artifacts-todo @soft
  Rule: Visual regression testing with different sized images should be supported
    
    Background:
      Given I load the file "tests/examples/simple.html"

    Example: Setting a baseline image
      Given the browser size is 200 x 800
      Then I take a screenshot named "visual-regression-different-sizes"

    Example: Comparing images with different dimensions can pass if maxDiffPercentage is set
      Given the following world config:
        ```yaml
        screenshotOptions:
          maxDiffPercentage: 1
          resizeEnabled: true
        ```
      And the browser size is 200 x 805
      Then the screenshot "visual-regression-different-sizes" should match
    
    Example: Comparing images with different dimensions can pass if maxDiffPixels is set
      Given the following world config:
        ```yaml
        screenshotOptions:
          maxDiffPixels: 1000
          resizeEnabled: true
        ```
      And the browser size is 200 x 805
      Then the screenshot "visual-regression-different-sizes" should match

    Example: Comparing images with different dimensions still fails, but with a diff 
      Given the following world config:
        ```yaml
          screenshotOptions:
            resizeEnabled: true
        ```
      Given the browser size is 200 x 805
      When the screenshot "visual-regression-different-sizes" should match
      Then error 1 should NOT contain "expected: w:"
      And error 1 should contain "Images were too different"
      And clear error 1
      And the screenshot "visual-regression-different-sizes.png.diff.png" should exist--delete it
      And the screenshot "visual-regression-different-sizes.png.actual.png" should exist--delete it

    Example: Ignoring the resized area results in a passing test
      Given the following world config:
        ```yaml
          screenshotOptions:
            resizeEnabled: true
            resizeIgnored: true
        ```
      Given the browser size is 200 x 805
      When the screenshot "visual-regression-different-sizes" should match

  @skip-ci @artifacts-todo
  Rule: Setting screenshot options must be supported

    Scenario: Setting a screenshot mask
      Given I load the file "tests/examples/example.html"
      And the following world config:
        ```yaml
        screenshotOptions:
          mask:
            - form
        ```
      Then the screenshot should match

    Scenario: Setting a clip area
      Given I load the file "tests/examples/example.html"
      And the following world config:
        ```yaml
          screenshotOptions:
            clip:
              x: 0
              y: 60
              width: 300
              height: 180
        ```
      Then the screenshot should match

    Scenario: Two screenshots with a mask
      Given I load the file "tests/examples/example.html"
      And the following world config:
        ```yaml
        screenshotOptions:
          mask:
            - form
        ```
      When I take a screenshot named "mask"
      And I take a screenshot named "mask"
      Then the screenshot "mask.png" should exist--delete it


  Rule: Screenshots should be placed in the proper directory

    Scenario: Taking a screenshot
      When I take a screenshot
      Then the screenshot "Feature Basic tests of Playwright browser and steps_Taking a screenshot_01.png" should exist--delete it

    Scenario: Taking a named screenshot
      When I take a screenshot named "test"
      Then the screenshot "test.png" should exist--delete it

    Scenario: Taking a screenshot of an element
      Given I load the file "tests/examples/example.html"
      When I take a screenshot of the "Image" link
      Then the screenshot "Feature Basic tests of Playwright browser and steps_Taking a screenshot of an element_02.png" should exist--delete it

    Scenario: Taking a named screenshot of an element
      Given I load the file "tests/examples/example.html"
      When I take a screenshot of the "XKCD Comic" img named "test2"
      Then the screenshot "test2.png" should exist--delete it

    Scenario: Scenario with / slash in the name does not create a directory
      Given I take a screenshot
      Then the screenshot "Feature Basic tests of Playwright browser and steps_Scenario with   slash in the name does not create a directory_01.png" should exist--delete it

    Scenario: Scenario with /../../../ traversal in the name does not escape the directory
      Given I take a screenshot
      Then the screenshot "Feature Basic tests of Playwright browser and steps_Scenario with  .. .. ..  traversal in the name does not escape the directory_01.png" should exist--delete it

    Scenario: Named screenshot with / slash in the name creates a directory
      Given I take a screenshot named "test/slash"
      Then the screenshot "test/slash.png" should exist--delete it

    Scenario: Named screenshot with /../../../ traversal in the name does not escape the screenshot directory
      Given I take a screenshot named "test/../../../traversal"
      Then the screenshot "traversal.png" should exist--delete it

  Rule: Playwright timeouts must be supported

    Background:
      Given the following world config:
        ```yaml
          defaultTimeout: 1000
          actionTimeout: 2000
          navigationTimeout: 3000
        ```
      Given I am a user "new"
      When I load the file "tests/examples/example.html"

    @soft
    Scenario: Action takes too long
      When I click on the "Not a link!" link
      Then error 1 should contain "2000ms"
      And clear error 1

    @soft @chromium
    Scenario: Navigation takes too long
      Given the network latency is 4000ms
      When I visit "https://xkcd.com/2928/"
      Then error 1 should contain "3000ms"
      And clear error 1

  Rule: Playwright launch and context options must be configurable

    @chromium
    Scenario: launchOptions are passed to the browser
      Given the following world config:
        ```yaml
          launchOptions:
            args: ["--user-agent=QPLaunchTest"]
        ```
      When I load the file "tests/examples/example.html"
      Then navigator.userAgent should contain "QPLaunchTest"

    @chromium
    Scenario: launchOptions can be set per browser
      Given the following world config:
        ```yaml
          launchOptions:
            args: ["--user-agent=QPAllBrowsers"]
            chromium:
              args: ["--user-agent=QPChromiumOnly"]
            firefox:
              args: ["--user-agent=QPFirefoxOnly"]
        ```
      When I load the file "tests/examples/example.html"
      Then navigator.userAgent should contain "QPChromiumOnly"
      And navigator.userAgent should not contain "QPFirefoxOnly"

    @chromium
    Scenario: executablePath can be set
      Given the browser is launched with Playwright's chromium executablePath
      When I load the file "tests/examples/example.html"
      Then the browser should be connected

    Scenario: contextOptions are passed to every identity's context
      Given the following world config:
        ```yaml
          contextOptions:
            userAgent: QPContextTest
        ```
      When I load the file "tests/examples/example.html"
      Then navigator.userAgent should contain "QPContextTest"
      Given I am a user "second"
      Then navigator.userAgent should contain "QPContextTest"

    @chromium
    Scenario: contextOptions can grant permissions
      Given the following world config:
        ```yaml
          contextOptions:
            permissions: ["microphone"]
        ```
      When I load the file "tests/examples/example.html"
      Then the "microphone" permission should be "granted"

    @nojs
    Scenario: the @nojs tags override contextOptions.javaScriptEnabled
      Given the following world config:
        ```yaml
          contextOptions:
            javaScriptEnabled: true
        ```
      When I load a page whose script adds text
      Then I should see "JavaScript did not run"
      And I should not see "This text was added by JavaScript"

  Rule: Scenarios can run without a browser

    @nobrowser
    Scenario: API requests work without a browser
      Given a scenario test server is running
      When I request "/"
      Then the response status should be 200
      And the response text should contain "Hello, world!"
      And no browser should have been launched

    @nobrowser @soft
    Scenario: Using the page without a browser gives a clear error
      When I load the file "tests/examples/example.html"
      Then error 1 should contain "This scenario has no browser, because it is tagged @nobrowser"
      And clear error 1

    Scenario: world.request uses the browser context when there is one
      Given a scenario test server is running
      When I request "/"
      Then the response status should be 200
      And world.request should use the browser context

  Rule: Dark mode should be supported

    @dark
    Scenario: Dark mode should be enabled
      Given the following world config:
        ```yaml
          screenshotOptions:
            clip:
              x: 0
              y: 0
              width: 10
              height: 10
        ```
      Given I load the file "tests/examples/simple.html"
      Then the screenshot should match
