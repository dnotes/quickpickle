Feature: The {should} parameter

  Scenario: positive and negative forms, in any of the supported casings
    Then the number 2 should be even
    And the number 3 should not be even
    And the number 4 SHOULD be even
    And the number 5 should NOT be even
    And the number 7 SHOULD NOT be even

  @fails
  Scenario: the negative form really negates
    Then the number 2 should not be even
