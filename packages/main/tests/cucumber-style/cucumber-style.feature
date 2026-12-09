Feature: Cucumber-style step definitions with stepStyle: 'cucumber'

  Scenario: parameters arrive without the world, which is `this`
    Given I have 5 cucumbers
    Then I should have 5 cucumbers
    And the Before hook ran with `this`
    And a library step gets the world as its first argument, and 5

  Scenario: steps that don't use `this` get only their parameters
    Then 2 plus 3 is 5
    And the word "pickle" has 6 letters
    And this table has 2 rows:
      | one |
      | two |

  Scenario: data tables arrive as the last argument
    Given the following cucumbers:
      | name  |
      | one   |
      | two   |
    Then I should have 2 cucumbers
