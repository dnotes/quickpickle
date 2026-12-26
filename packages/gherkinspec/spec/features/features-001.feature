Feature: Features

Features follow Gherkin syntax; the only difference is how they
appear in the GherkinSpec index.

  Background:
    Given the following config:
    ```yaml
    subjects: [posts]
    ```
    And a "Posts" feature

  @markdown @html
  Rule: Rules and scenarios become a two-level list

    Scenario: Rules and scenarios become a two-level list
      Given a "Reading a post" scenario
      And a "Writing a post" rule
      And a "Writing a draft" scenario
      Then the output should contain:
      ```md
      ## [Posts](Posts.feature)

      - Reading a post
      - Writing a post
        - Writing a draft

      ```

  @markdown @html
  Rule: Adjacent scenarios with the same name are merged

    Scenario: Adjacent scenarios with the same name are merged
      Given a "Reading a post" scenario
      And a "Reading a post" scenario
      Then the output should contain:
      ```md
      - Reading a post

      <!-- /GherkinSpec -->
      ```

    Scenario: ...even into their rule
      Given a "Writing a post" rule
      And a "Writing a post" scenario
      Then the output should contain:
      ```md
      - Writing a post

      <!-- /GherkinSpec -->
      ```

    Scenario: ...ignoring case
      Given a "Reading a post" scenario
      And a "reading a post" scenario
      Then the output should contain:
      ```md
      - Reading a post

      <!-- /GherkinSpec -->
      ```

    Scenario: ...but not with other scenarios between them
      Given a "Reading a post" scenario
      And a "Reading a draft" scenario
      And a "Reading a post" scenario
      Then the output should contain:
      ```md
      - Reading a post
      - Reading a draft
      - Reading a post

      <!-- /GherkinSpec -->
      ```

  @markdown @html
  Rule: A Scenario Outline may be merged

    Scenario: ...if it has no parameters in the name
      Given an "Example with no parameters" scenario outline with 3 examples
      Then the output should contain:
      ```md
      - Example with no parameters
      ```

    Scenario: ...or if it is tagged with `@spec:merge`
      Given an "Example with <n> parameters" @spec:merge scenario outline with 3 examples
      Then the output should contain:
      ```md
      - Example with `<n>` parameters
      ```
      And the output should NOT contain:
      ```md
      - Example with 1 parameters
      ```

    Scenario: Otherwise, Scenario Outlines are not merged
      Given an "Example with <n> parameters" scenario outline with 3 examples
      Then the output should contain:
      ```md
      - Example with 1 parameters
      - Example with 2 parameters
      - Example with 3 parameters
      ```

  @markdown @html
  Rule: Converting Gherkin to Markdown

    Scenario: Scenario Outline parameters show as code
      Given a "Writing <n> posts" @spec:merge scenario outline with 3 examples
      Then the output should contain:
      ```md
      - Writing `<n>` posts
      ```

    Scenario: HTML elements are escaped
      Given a "Showing <b>bold</b> text" scenario
      Then the output should contain:
      ```md
      - Showing \<b>bold\</b> text
      ```

    Scenario Outline: List delineators are escaped
      Given a "<char> Reading a post" scenario
      Then the output should contain:
      ```md
      - \<char> Reading a post
      ```

      Examples:
        | char |
        | - |
        | * |
        | + |

    Scenario: Numbered lists are escaped
      Given a "1. Reading a post" scenario
      Then the output should contain:
      ```md
      - 1\. Reading a post
      ```

    Scenario: Thematic breaks are escaped
      Given a "---" scenario
      Then the output should contain:
      ```md
      - \---
      ```
