@cli
Feature: CLI: gherkinspec guide

`gherkinspec guide` keeps the guide to writing the spec up to date: its copy,
SPEC_GUIDE.md beside the spec's file, and a section linking it in AGENTS.md,
CLAUDE.md and CONTRIBUTING.md. It says whether each is up to date, and asks
before changing any that isn't. `gherkinspec init` writes them too.

  Rule: Writing the guide

    The guide is a copy of the one gherkinspec ships, so people can read it,
    and change it for their project.

    Scenario: Writing the guide
      When I run "gherkinspec guide --yes"
      Then the file "SPEC_GUIDE.md" should contain "<!-- SPEC_GUIDE.md from gherkinspec"

  Rule: Linking it for agents and contributors

    A short section, between markers like the README's index, says where the
    spec is and links the guide. It goes in AGENTS.md and CLAUDE.md, where
    they are, or else a new AGENTS.md; only in AGENTS.md where CLAUDE.md
    imports it; and in CONTRIBUTING.md, where there is one.

    Scenario: Linking it for agents
      When I run "gherkinspec guide --yes"
      Then the file "AGENTS.md" should contain "<!-- GherkinSpec guide -->"
      And the file "AGENTS.md" should contain "SPEC_GUIDE.md"

    Scenario: ...in CLAUDE.md, where there is one
      Given the "CLAUDE.md" file
      When I run "gherkinspec guide --yes"
      Then the file "CLAUDE.md" should contain "<!-- GherkinSpec guide -->"
      And the file "AGENTS.md" should not exist

    Scenario: ...but only in AGENTS.md, where CLAUDE.md imports it
      Given the "CLAUDE.md" file:
        ```md
        @AGENTS.md
        ```
      When I run "gherkinspec guide --yes"
      Then the file "AGENTS.md" should contain "<!-- GherkinSpec guide -->"
      But the file "CLAUDE.md" should not contain "<!-- GherkinSpec guide -->"

    Scenario: ...and for contributors, in CONTRIBUTING.md
      Given the "CONTRIBUTING.md" file
      When I run "gherkinspec guide --yes"
      Then the file "CONTRIBUTING.md" should contain "SPEC_GUIDE.md"

    Scenario: ...after what's in the file already
      Given the "AGENTS.md" file:
        ```md
        # Agents
        ```
      When I run "gherkinspec guide --yes"
      Then the file "AGENTS.md" should contain:
        ```md
        # Agents

        <!-- GherkinSpec guide -->
        ## The spec
        ```

    Scenario: ...replacing only what's between the markers
      Given the "AGENTS.md" file:
        ```md
        # Agents

        <!-- GherkinSpec guide -->
        The old section
        <!-- /GherkinSpec guide -->
        ```
      When I run "gherkinspec guide --yes"
      Then the file "AGENTS.md" should contain "# Agents"
      But the file "AGENTS.md" should not contain "The old section"

  Rule: Checking whether they're up to date

    Scenario: Checking whether they're up to date
      Given the guide is up to date
      When I run "gherkinspec guide"
      Then I should see "SPEC_GUIDE.md is up to date"
      And I should see "AGENTS.md is up to date"

    Scenario: ...with --check, which fails if one isn't
      Given a guide from an older gherkinspec
      When I run "gherkinspec guide --check"
      Then the command should fail
      And I should see "SPEC_GUIDE.md is from an older gherkinspec"

  Rule: Updating what's out of date

    Scenario: Updating what's out of date
      Given the guide is up to date
      And a guide from an older gherkinspec
      When I run "gherkinspec guide"
      Then the script should ask:
        | Update SPEC_GUIDE.md? | Yes |

    Scenario: ...but asking before replacing a guide that's been changed
      Given the guide is up to date
      And a guide that's been changed
      When I run "gherkinspec guide"
      Then I should see "SPEC_GUIDE.md has been changed here"
      And the script should ask:
        | Replace SPEC_GUIDE.md with gherkinspec's guide? | No |

    Scenario: ...which is kept if the answer is no
      Given the guide is up to date
      And a guide that's been changed
      When I run "gherkinspec guide" answering:
        | Replace SPEC_GUIDE.md with gherkinspec's guide? | No |
      Then the file "SPEC_GUIDE.md" should contain "Changed here"
