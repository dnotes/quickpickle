@soft
Feature: Line numbers for failing Background steps

  Background:
    Given the tests fail

  Scenario: a failing Feature Background step reports its own line
    Then the stack for error 1 should contain "background-lines.feature:5:1"
    And clear error 1

  Rule: Rule Backgrounds

    Background:
      Given the tests fail

    Scenario: a failing Rule Background step reports its own line
      Then the stack for error 1 should contain "background-lines.feature:5:1"
      And the stack for error 2 should contain "background-lines.feature:14:1"
      And clear 2 errors
