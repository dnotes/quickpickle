Feature: Identities without Playwright

  Scenario: a step that starts with an actor runs as them
    Given I am Alice
    And I am Bob
    Then Alice notes "hers"
    And the note of "Alice" should be "hers"
    And I should be "Bob"

  Scenario: other actors are passed by name, worked out before switching
    Given I am an agent
    And I am Alice
    And I am Bob
    Then Alice meets the user as "Alice" with "Bob"
    And the user meets an agent as "Bob" with "agent"

  Scenario: an agent is set up by a step that names it later
    Given a record for Claude
    Then Claude notes "its own"
    And the note of "Claude" should be "its own"
    And I should be "default"

  @fails
  Scenario: an actor who was never set up
    Then Bob notes "x"

  @fails
  Scenario: a step that fails
    Given a record for Claude
    Then Claude fails

  @bob
  Scenario: set up from a tag, in init()
    Then Bob notes "tagged"
    And the note of "Bob" should be "tagged"
