Feature: Subjects

Subjects are the top-level concerns of your application, and the major headings
in the spec index. Most often they should be nouns, with features describing
what can be done with them and how to do it (verbs), or different states or 
characteristics (adjectives) that describe the subject.

  Background:
    Given the following config:
    ```yaml
    subjects:
      - posts
      - accounts
    ```

  Rule: Using a subject in a feature

    Background:
      Given an "Accounts" feature

    @api
    Scenario: Using a subject in a feature

      Subjects declared in the configuration file are not case-sensitive.

      Then the following subjects should exist:
      | Accounts |

    @markdown @html
    Scenario: ...results in a level 2 heading
      Then the output should contain:
      ```md
      ## [Accounts](Accounts.feature)
      ```

  Rule: Subjects should be unique

    No two features should describe the same subject without a subheading. Subject matches
    are not case-sensitive.

    Background:
      Given a "Posts" feature in "Posts-1.feature"
      And a "posts" feature in "posts-2.feature"

    @api
    Scenario: Subjects should be unique
      Then the following subjects should exist:
      | Posts |
      | posts |
      But the spec should parse with a "Duplicate subject" warning

    @cli
    Scenario: ...or it is a "Duplicate subject" warning
      Then the output should contain:
      ```md
      ## [Posts](Posts-1.feature)

      ## [posts](posts-2.feature)

      ```
      But I should see a "Duplicate subject" warning

  Rule: Subjects should be declared

    @api
    Scenario: Subjects should be declared
      Given an "Accounts: Lifecycle" feature
      And a "Posts: Viewing" feature
      Then the spec should parse

    @api
    Scenario: Undeclared subjects still parse
      Given a "Foo" feature
      Then the spec should parse with an "Undeclared subject" warning

    @cli
    Scenario: ...with an "Undeclared subject" warning
      Given a "Foo" feature
      Then the output should contain:
      ```md
      ## [Foo](Foo.feature)

      ```
      But I should see an "Undeclared subject" warning

  Rule: Subjects are indexed in the configured order

    Background:
      Given an "Accounts" feature
      And a "Posts" feature

    @api
    Scenario: Subjects are indexed in the configured order
      Then the following subjects should exist:
      | Posts |
      | Accounts |
      
    @markdown @html
    Scenario: ...and output in that order
      Then the output should contain:
      ```md
      ## [Posts](Posts.feature)

      ## [Accounts](Accounts.feature)

      ```

  Rule: Undeclared subjects are indexed at the end

    @api
    Scenario: Undeclared subjects are indexed at the end
      Given a "Foo" feature
      And an "Accounts" feature
      Then the following subjects should exist:
      | Accounts |
      | Foo |

  Rule: Using arbitrary subheadings on subjects

    Background: 
      Given an "Accounts: Lifecycle" feature

    @api
    Scenario: Using arbitrary subheadings on subjects
      Then the following subjects should exist:
      | Accounts |
      | Accounts: Lifecycle |

    @markdown @html
    Scenario: ...results in a level 3 heading
      Then the output should contain:
      ```md
      ## Accounts

      ### [Lifecycle](Accounts-Lifecycle.feature)

      ```

    @api
    Scenario: Subheadings don't require declaration
      Then the spec should parse

    @api
    Scenario: Subheadings are ordered according to filename
      Given an "Accounts: Viewing" feature in "Accounts-1.feature"
      Then the following subjects should exist:
      | Accounts |
      | Accounts: Viewing |
      | Accounts: Lifecycle |

    @api
    Scenario: Subheadings may be duplicate
      Given an "Accounts: Lifecycle" feature in "Accounts-2.feature"
      Then the following subjects should exist:
      | Accounts |
      | Accounts: Lifecycle |
      | Accounts: Lifecycle |
      And the spec should parse


    


