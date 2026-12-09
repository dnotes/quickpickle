Feature: Articles in identity names

  Scenario: the world's methods ignore articles
    Given a browser for other
    Then the identity "the other" should be "other"

  Scenario: a step that starts with an actor runs as them, and isn't passed the name
    Given a browser for other
    And a browser for new
    Then other meets the user as "other" with "default"
    And new meets other as "new" with "other"
    And I meet the user as "default" with "default"
    And the identity should be "default"
