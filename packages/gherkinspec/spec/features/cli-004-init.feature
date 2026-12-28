@cli
Feature: CLI: gherkinspec init

`gherkinspec init` begins a spec. It asks where things go, checks the
project, shows what it will write, and writes the spec's file and its first
index. Each question has an option, which `gherkinspec init --help` lists,
and `--yes` takes the defaults for the rest.

  Background:
    Given a new project

  Rule: Questions the init script asks

    Scenario: ...with default answers
      When I run "gherkinspec init"
      Then the script should ask:
        | Spec folder                                  | doc/spec          |
        | Markdown file for the index                  | README.md         |
        | Package name                                 |                   |
        | Features folder                              | doc/spec/features |
        | Manual folder                                | doc/spec/manual   |
        | Layers                                       | Web app           |
        | Write the guide for agents and contributors? | No                |
        | Main subject                                 |                   |
        | Write these?                                 | Yes               |

    Scenario: ...with a custom spec folder
      When I run "gherkinspec init"
      And I answer the "Spec folder" prompt with "fwah"
      Then the script should ask:
        | Markdown file for the index | README.md           |
        | Package name                |                     |
        | Features folder             | fwah/features       |
        | Manual folder               | fwah/manual         |

    Scenario: ...with custom layers
      When I run "gherkinspec init"
      And I answer the "Layers" prompt with "custom"
      Then the script should ask:
        | Custom layers | behavior:api interaction:desktop,mobile |

    Scenario: The script won't ask for a package name if one is obvious
      Given a package.json named "Example"
      When I run "gherkinspec init"
      Then the script should ask:
        | Spec folder                 | doc/spec            |
        | Markdown file for the index | README.md           |
        | Features folder             | doc/spec/features   |

    Scenario: ...or if there is already a README
      Given the "README.md" file
      When I run "gherkinspec init"
      Then the script should ask:
        | Spec folder                 | doc/spec            |
        | Markdown file for the index | README.md           |
        | Features folder             | doc/spec/features   |

  Rule: Creating a spec

    Scenario: Creating a spec
      When I run "gherkinspec init --yes"
      Then the file "doc/spec/_gherkinspec.yml" should contain "features: features/**/*.feature"
      And the file "README.md" should contain "<!-- /GherkinSpec -->"

    Scenario: ...in docs/spec, where there's a docs folder
      Given a "docs" folder
      When I run "gherkinspec init --yes"
      Then the file "docs/spec/_gherkinspec.yml" should exist

    Scenario: ...but never over an existing spec
      Given the "spec/_gherkinspec.yml" file
      When I run "gherkinspec init --yes"
      Then the command should fail
      And I should see "There's a spec here already: spec/_gherkinspec.yml"

    Scenario: ...with custom folders
      When I run "gherkinspec init" answering:
        | Spec folder                 | spec          |
        | Markdown file for the index | docs/SPEC.md  |
        | Features folder             | spec/stories  |
      Then the file "spec/_gherkinspec.yml" should contain "readme: ../docs/SPEC.md"
      And the file "spec/_gherkinspec.yml" should contain "features: stories/**/*.feature"

    Scenario: ...with custom layers
      When I run "gherkinspec init" answering:
        | Layers        | Custom                           |
        | Custom layers | behavior:api interaction:cli,tui |
      Then the file "doc/spec/_gherkinspec.yml" should contain "- { name: tui, group: interaction }"

  Rule: Creating the Features folder

    Scenario: Creating the Features folder
      When I run "gherkinspec init --yes"
      Then the folder "doc/spec/features" should exist

  Rule: Creating the Manual folder

    Scenario: Creating the Manual folder
      When I run "gherkinspec init --yes"
      Then the file "doc/spec/_gherkinspec.yml" should contain "html: manual"
      And the file "doc/spec/manual/index.html" should exist

    Scenario: ...but not if its folder is cleared
      When I run "gherkinspec init"
      And I answer the "Manual folder" prompt with ""
      Then the file "doc/spec/_gherkinspec.yml" should not contain "html:"
      And the folder "doc/spec/manual" should not exist

    Scenario: ...and adding a new .gitignore
      Given a ".git" folder
      When I run "gherkinspec init --yes"
      Then the file ".gitignore" should contain "/doc/spec/manual/"

    Scenario: ...and adding to an existing .gitignore
      Given the ".gitignore" file:
        ```
        node_modules
        ```
      When I run "gherkinspec init --yes"
      Then the file ".gitignore" should contain:
        ```
        node_modules
        /doc/spec/manual/
        ```

  Rule: Creating a new README

    Scenario: ...with no package name
      When I run "gherkinspec init --yes"
      Then the file "README.md" should begin with "<!-- GherkinSpec"

    Scenario: ...with the package name it's given
      When I run "gherkinspec init" answering:
        | Package name | Example |
      Then the file "README.md" should begin with "# Example"

    Scenario: ...with a package name and description from package.json
      Given the "package.json" file:
        ```json
        { "name": "Example", "description": "This is an example project." }
        ```
      When I run "gherkinspec init --yes"
      Then the file "README.md" should contain:
        ```md
        # Example

        This is an example project.

        <!-- GherkinSpec
        ```

  Rule: Adding to an existing README

    Scenario: Adding to an existing README
      Given the "README.md" file:
        ```md
        # Example
        ```
      When I run "gherkinspec init --yes"
      Then the file "README.md" should contain:
        ```md
        # Example

        <!-- GherkinSpec
        ```

  Rule: Writing the guide for agents and contributors

    It writes the guide to writing the spec, and links it for agents and
    contributors, as `gherkinspec guide` does (see CLI: gherkinspec guide).

    Scenario: Writing the guide for agents and contributors
      Given a "CONTRIBUTING.md" file
      When I run "gherkinspec init --yes --guide"
      Then the file "doc/spec/SPEC_GUIDE.md" should exist
      And the file "AGENTS.md" should contain "doc/spec/SPEC_GUIDE.md"
      And the file "CONTRIBUTING.md" should contain "doc/spec/SPEC_GUIDE.md"

  Rule: Writing the first Subject

    Scenario: Writing the first subject
      When I run "gherkinspec init" answering:
        | Main subject | Example |
      Then the file "doc/spec/_gherkinspec.yml" should contain:
        ```yaml
        subjects:
          - Example
        ```
      And the file "doc/spec/features/example-001.feature" should contain "Feature: Example"

  Rule: Running the script without a terminal

    Scenario: Running the script without a terminal
      When I run "gherkinspec init --layers library --no-manual --yes"
      Then the file "doc/spec/_gherkinspec.yml" should contain "- { name: api, group: behavior }"
      But the file "doc/spec/manual/index.html" should not exist

    Scenario: ...fails when there are questions left
      When I run "gherkinspec init" with no input
      Then the command should fail
      And I should see "run gherkinspec init --yes"

  Rule: Checking the project

    Scenario: Checking the features already there
      Given a "Budget" feature in "doc/spec/features/budget.feature"
      And a "Saving" scenario with no layer
      When I run "gherkinspec init --yes"
      Then I should see "1 feature file in doc/spec/features: 1 Missing layer"

    Scenario: ...and the README
      Given the "README.md" file
      When I run "gherkinspec init --yes"
      Then I should see "README.md has no index yet: it's written at the end"

    Scenario: ...and any QuickPickle configuration
      Given the "vitest.config.ts" file:
        ```ts
        export default { plugins: [quickpickle()], test: { include: ['doc/**/*.feature'] } }
        ```
      When I run "gherkinspec init --yes"
      Then I should see "Add this to quickpickle's options in vitest.config.ts: gherkinspec: 'doc/spec/_gherkinspec.yml'"
