Feature: Parameter types can be defined after the steps that use them

  Scenario: a step file uses a parameter type from a later setup file
    Given I pick a pear
    Then the fruit should be "PEAR"
