Feature: Cucumber-style step definitions with stepStyle: 'cucumber'

  Scenario: parameters arrive without the world, which is `this`
    Given I have 5 cucumbers
    Then I should have 5 cucumbers
    And the Before hook ran with `this`
    And a library step gets the world as its first argument, and 5

  Scenario: data tables arrive as the last argument
    Given the following cucumbers:
      | name  |
      | one   |
      | two   |
    Then I should have 2 cucumbers
