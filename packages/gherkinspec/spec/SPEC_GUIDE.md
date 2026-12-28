# Gherkin Spec guide

**The following considerations should be considered principles, not hard rules. They must be balanced and occasionally ignored.**

## Process for new or changed functionality

1. Stub any new Rules and Scenarios in the feature files, or change existing Scenarios to suit the new behavior.

2. Run `gherkinspec index` and make sure it reads coherently. (AI agents are not yet good at this, and should probably check with the human for complex changes.)

3. Code away, you crazy hero! Make your changes and fill out your Gherkin scenarios, in an order that makes sense to you.

4. Read the new and changed scenarios and make sure that the behavior is what you intended, and that the steps read comfortably, even for new users. (AI agents are not yet good at this either.)

5. Read new or changed step definition code **carefully** -- yes even you gentle vibe coder! -- it is the truly important part that ensures the behavior of your app.

## Structure

- Heading 2: Subjects -- major data objects or actions, e.g. `Worksheet`
- Heading 3: Subheadings, e.g. `Worksheet: Lifecycle`
- Outline level 1: Things you can do using the application, generally something like `Creating a Worksheet`
- Outline level 2: Ways to do those things for each layer of the application, e.g. `With the "New worksheet" button`

```gherkin
Feature: Worksheets: Lifecycle

Rule: Creating a worksheet

  @api
  Scenario: Creating a worksheet
    
    API or backend tests are the testing layer for what the app allows you to do. They should generally be named the same as the Rule, and therefore should not generally appear separately in the GherkinSpec Index. They run against the API and verify against the API, to ensure that those pathways work.

    When I create a "Budget" worksheet
    Then a "Budget" worksheet should exist

  @ui
  Scenario: ...with the "New worksheet" button
    
    UI or frontend tests are the testing layer for how the user does things. Some apps may have multiple UI layers, like @desktop, @mobile, etc. UI scenarios should start with an ellipsis if they continue the text immediately above them, but that will not always be the case. UI tests should *either* run against the UI and test against the API *or* simply test against the UI after background steps run against the API. In some simple cases, a test can run against the UI and verify against *both* the API and the UI. In the case below, the first two steps are run against the UI, then checked against the API, and finally checked against the UI.

    When I click the "New worksheet" button
    And I enter "Budget" for "Name"
    Then a "Budget" worksheet should exist
    And I should see the "Budget" worksheet
```

## Naming Scenarios

- Scenario names should be short
- Rule names should be even shorter
- The first Scenario after a Rule should often repeat its name
- Scenarios should often (but not always) begin with an ellipsis if they directly continue the last rule or scenario that did not begin with one.

## Writing Steps

### Principles of a good Gherkin grammar

**These three important principles need to be balanced** when writing step definitions.

- Keep the step definition grammar small
- Test all the most important behavior
- Make the features readable for all stakeholders

### Step definition code

- Code should be as direct as possible, without unnecessary abstraction
- Don't repeat code unnecessarily

### PREFER: 
- parameterized steps, when appropriate (don't go crazy)
- numbers as digits
- concise phrasing
- support `plural(s)` and `a/an/the` articles
- values in step text
- a {should} parameter covering `should` and `should not`

### AVOID:
- too many single-use steps (though often they are necessary)
- single-use parameters (worse than single-use steps *unless* it is a general term likely to be reused, e.g. hidden/visible)
- reading step text for code logic (worse than single-use parameters)
- steps with "X and Y"
- repetitive steps in one scenario
- overly-parameterized steps
- step definitions with ambiguous internal meaning, e.g. `{string} should be {string}` or `it should be disabled`
  
## Testing

The following is a somewhat disorganized hodgepodge of advice for avoiding pitfalls when writing tests for web applications on multiple layers of API and UI.

- **Don't check API results by looking at the UI**, and have two separate tests for data being saved and data being displayed.
  - Example: an API test for 'Then the "Foo" worksheet should exist' and a UI test for 'Then I should see the "Foo" worksheet'
- **Don't check UI results by finding an unrelated element**
  - Example: If your scenario is about navigating to an account's details screen, the scenario should end with 'Then I should see the "Personal" account's details' instead of 'Then I should see the "Close Personal" button'. 
  - Example: If you need to find out if the Widgets table has loaded, the code should check for 'the "Widgets" table', not 'the "Close Widgets" button'.
- **Don't execute JavaScript on the page** unless absolutely necessary.
- **Don't use bounding boxes** for testing except for precise mouse movements, drag and drop, etc.
- **Use mostly web app language for UI tests**, i.e. ARIA, HTML elements, events, etc. Here are some exceptions:
  - **Regions and mobile dialogs**: Apps should define region names and mobile dialogs that make sense, like a "tab" or a "sidebar" or a "panel" or a "screen" or "details", and these should have their own UI steps, like 'Given I open the "Personal" account's details'
  - **Data structures**: If you're testing that an Item object is there in a list of Items, you have to be able to say 'Then the "Foo" item should exist', not just 'Then I should see "Foo"', because that is text that may appear elsewhere on the page and is not intrinsically related to the particular Item you're trying to verify.
  - If you're using QuickPickle, it may be helpful to override PlaywrightWorld's `locatorFor` method to support **specific locators for the data structures and regions that apply to your app**.
- **Permissions are separate from display**, i.e. "I should be able to see" is an API step, and "I should see" is a UI step. A gherkin spec should generally test for both, but in different scenarios.
- **Don't show obvious things unless it's necessary**
  - Example: Right click does the same thing as left click = obvious and unimportant: no separate scenario for right-click
  - Example: Cmd+C is supposed to copy text = obvious but important: write a scenario so that copy doesn't break, e.g. from a misplaced `user-select:none`, and maybe more so that nothing breaks copying from the context menu
- **Avoid tap-dancing around the UI**. Scenarios that read "When I click here, and I click there, and I click there" should be condensed, and keyboard navigation must be rigorously avoided.
  - Have one scenario to show how to get to a deep "Details" dialog, and then start later scenarios with 'Given I am on the "Details" dialog' to show all the things you can do there
  - Have a single step for menu choices, e.g. 'When I click "File" / And I click "Export..."' should become something like 'When I choose "Export" from the "File" menu'
  - Don't use keyboard navigation, e.g. "I press Tab Tab Tab", because it is opaque to the user
  - In general avoid steps that type in favor of steps that set data
- **Use simple, meaningless, monotonous examples**. Examples that are too real or varied distract from learning the application. The goal of the spec is that people should think about how your program operates, not how to use it in real life. Also, insofar as it makes sense, make the data the same across all scenarios in a file, so that people don't have to think again about every example.
  - Example: A full table of budget details with real-sounding accounts and transactions is too much; use a simple and meaningless one like Lunch $10.00, exactly the same across an entire file.
- **Test configuration options in Scenario Outlines**.
- **Avoid unnecessary abstraction**
  - **Group step defitions** by subject and subheading. You may prefer one long bannered file over multiple smaller files.
  - Put **helper functions next to the step definitions that use them**.
