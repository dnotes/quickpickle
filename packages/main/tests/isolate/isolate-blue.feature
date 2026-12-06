Feature: Setup files re-run with isolate:false (blue)

  Scenario: Steps, parameter types and hooks are registered once
    Given the color is blue
    Then the Before hook should have run once
    And both factory-made hooks should have run once
