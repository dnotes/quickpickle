Feature: Layers

Layers are the ways a spec's scenarios check the app, named by their tags.
Behavior layers (like "api") check what the app does; interaction layers
(like "desktop" or "mobile") check how people do it. A test runner like
QuickPickle runs each scenario once in each of its layers.

  Rule: Declaring layers

    Background:
      Given the following config:
        ```yaml
        layers:
          - { name: api, group: behavior, description: the app's API }
          - { name: desktop, group: interaction }
          - { name: mobile, group: interaction }
        ```

    @api
    Scenario: ...in the config
      Then the following layers should exist:
        | name      | group       | description |
        | @api      | behavior    | the app's API |
        | @desktop  | interaction | |
        | @mobile   | interaction | |

    @api
    Scenario: Layers may be written with or without the @ symbol
      Given the following config:
        ```yaml
        layers:
          - { name: "@api", group: behavior }
          - { name: ui, group: interaction }
        ```
      Then the following layers should exist:
        | name  | group |
        | @api  | behavior |
        | @ui   | interaction |

    @cli
    Scenario: Layers are listed at the start of the index
      Then the output should contain:
        ```md
        ## Layers

        This Gherkin Spec addresses application functionality in the following layers
        of behavior (what it does) and interaction (how to do it):

        * Behavior
          * `@api`: the app's API
        * Interaction
          * `@desktop`
          * `@mobile`
        ```

  Rule: Declaring layer groups - behavior or interaction

    For the moment, the only two layer groups are "behavior"
    and "interaction"; this may change if a use case arises.

    @api
    Scenario: ...in the config
      Given an "@api" behavior layer
      And a "@ui" interaction layer
      Then the spec should parse

  Rule: A layer with no group is invalid

    @api
    Scenario: A layer with no group is invalid
      Given an "@api" layer with no group
      Then the spec should have an "Missing group" error

    @cli
    Scenario: ...and the output shows the error
      Given an "@api" layer with no group
      Then I should see an 'Missing group for @api' error
    
  Rule: A layer with a non-existent group is invalid

    @api
    Scenario: A layer with a non-existent group is invalid
      Given an "@api" layer in an "arbitrary" group
      Then the spec should have an "Invalid group" error

    @cli
    Scenario: ...and the output shows the error
      Given an "@api" layer in an "arbitrary" group
      Then I should see an "Invalid group for @api" error

  Rule: Layers must have different names

    Background:
      Given an "@api" behavior layer
      And an "api" interaction layer

    @api
    Scenario: ...or it is a "Duplicate layer" error
      Then the spec should have a "Duplicate layer" error

    @cli
    Scenario: ...or it is a "Duplicate layer" error
      Then I should see an "Duplicate layer" error

  Rule: If layers are configured, every scenario must have one

    Background:
      Given an "@api" behavior layer
      And an "Example" scenario with no layer

    @api
    Scenario: ...or it is a "Missing layer" error
      Then the spec should have a "Missing layer" error

    @cli
    Scenario: ...which says where it is
      Then I should see 'Missing layer in Scenario "Example"'

  Rule: If layers are not configured, they are not required

    @api
    Scenario:
      Given an "Example" scenario with no layer
      And no layers are configured
      Then the spec should parse

  Rule: A scenario inherits the layers of its rule, just like tags

    @api
    Scenario: A scenario has the layers of its rule
      Given the following layers:
      | @api  | behavior |
      | @ui   | interaction |
      And an "Example rule" @api rule
      And a "Example scenario" @ui scenario
      Then the "Example scenario" scenario should be in the following layers:
      | @api |
      | @ui |

  @cli
  Rule: Scenarios condensed in the index show all of their layers

    Scenario: Scenarios condensed in the index show all of their layers

      Given the following layers:
      | @api     | behavior |
      | @domain  | behavior |
      | @desktop | interaction |
      | @mobile  | interaction |
      And a "Example" @api scenario
      And a "Example" @desktop scenario
      Then the output should contain:
      ```md
      - Example `api` `desktop`
      ```

  @cli
  Rule: Rules and scenarios with only interaction layers are highlighted

    Scenario:
      Given the following layers:
      | @api  | behavior |
      | @ui   | interaction |
      And an "Example" rule
      And an "Implementation" @ui scenario
      Then the output should contain:
      ```md
      - _Example_
        - _Implementation_
      ```

    Scenario: ...unless the spec has no behavior layers
      Given a "@ui" interaction layer
      And an "Example" @ui scenario
      Then the output should contain:
      ```md
      - Example
      ```

  @cli
  Rule: A scenario in only some of a group's layers shows them

    Scenario: A scenario in only some of a group's layers shows them
      Given the following layers:
      | @desktop  | interaction |
      | @mobile   | interaction |
      Given an "Example" @mobile scenario
      Then the output should contain:
      ```md
      - Example `mobile`
      ```
