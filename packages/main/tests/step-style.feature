Feature: Step definitions can use `this`

  Scenario: in the default style, `this` is the world as well as the first argument
    Given a function step sets this.thisValue to 3
    Then world.thisValue should be 3
