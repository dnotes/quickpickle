# Gherkin Spec

A Gherkin Spec is a convention built on top of Gherkin syntax for the purpose of creating 
executable specifications that describe, define, and verify the behavior of an application.
It is primarily intended for web applications and similar programs with an API that mediates
behavior and one or more user interfaces for interacting with that functionality.

The words "describe", "define" and "verify" have specific meaning. Gherkin syntax...

* `describes` functionality in plain English, or potentially another human language
* `defines` functionality in that anything not in the spec is unspecified behavior
* `verifies` functionality in that the human language descriptions run as a test against the code

What separates a Gherkin Spec from other Gherkin implementations with Cucumber and BDD is a set of
conventions and extensions to facilitate:

* Testing behavior on API layers and UI layers together, each in the language of its domain
* Creating an index for the entire spec that reads like an instruction manual
* Maintaining shared code libraries for common domains, like web applications running in a browser

This program is a library of tools and an associated CLI for parsing Gherkin feature files as a 
Gherkin Spec. It is demonstrated and tested in the following layers:

<!-- GherkinSpec v1.0-next.0 index generated on 2026-12-25 -->

## Layers

* Behavior
  * `@api`: gherkinspec's functions, called in Node
* Interaction
  * `@cli`: the gherkinspec command

## [Subjects](features/subjects-001.feature)

- Using a subject in a feature
  - ...results in a level 2 heading
- Subjects should be unique
  - ...or it is a "Duplicate subject" warning
- Subjects should be declared
  - Undeclared subjects still parse
  - ...with an "Undeclared subject" warning
- Subjects are indexed in the configured order
  - ...and output in that order
- Undeclared subjects are indexed at the end
- Using arbitrary facets on subjects
  - ...results in a level 3 heading
  - Facets don't require declaration
  - Facets are ordered according to filename
  - Facets may be duplicate

## [Layers](features/layers-001.feature)

- Declaring layers
  - ...in the config
  - Layers may be written with or without the @ symbol
  - Layers are listed at the start of the index
- Declaring layer groups - behavior or interaction
  - ...in the config
- A layer with no group is invalid
  - ...and the output shows the error
- A layer with a non-existent group is invalid
  - ...and the output shows the error
- Layers must have different names
  - ...or it is a "Duplicate layer" error
- If layers are configured, every scenario must have one
  - ...or it is a "Missing layer" error
  - ...and it names the scenario
- If layers are not configured, they are not required
- A scenario inherits the layers of its rule, just like tags
  - A scenario has the layers of its rule

## [Features](features/features-001.feature)

- Rules and scenarios become a two-level list
- Adjacent scenarios with the same name are merged
  - ...even into their rule
  - ...ignoring case
  - ...but not with other scenarios between them
- A Scenario Outline may be merged
  - ...if it has no parameters in the name
  - ...or if it is tagged with `@spec:merge`
  - Otherwise, Scenario Outlines are not merged
- Converting Gherkin to Markdown
  - Scenario Outline parameters show as code
  - HTML elements are escaped
  - List delineators are escaped
  - Numbered lists are escaped
  - Thematic breaks are escaped

## [Descriptions](features/descriptions-001.feature)

- Writing Gherkin descriptions
  - Descriptions can have any text
  - ...which does not show in the index
- Using images
  - ...with a line break
  - ...results in lines of their own
- Using files
  - ...results in lines of their own
- Using links
  - ...results in lines of their own
- Showing multiple images, files or links
  - Several can be named on the lines under them
- Ordering the assets
  - Assets are stored in the order they were written
  - ...and appear in that order in the spec
- Using Markdown
  - Markdown can give them text
  - ...which is used as it is
- Writing relative paths
  - Paths are written relative to the feature file
  - ...and rendered relative to the README in the index
- Using a specific link protocol
- Scenarios condensed in the index show all of their images and links
- Linked files must exist
  - Images must exist
  - Files must exist
  - ...or it is a "Missing file" error

## [CLI](features/cli-001.feature)

- The command finds the spec
  - ...or is given its file or directory
  - ...and must be given one when there are several
- Errors fail the command
  - ...and warnings do not

### [gherkinspec index](features/cli-001-index.feature)

- The index is written into the spec's README
  - ...by `gherkinspec index`
  - ...which can be anywhere
- The index is written between its markers
  - ...replacing any older index
  - ...or at the end of a README without them
  - ...but not without the end marker
- The index is dated
  - ...and the date changes only when the index does
- Checking the index writes nothing
  - ...and passes when the index is up to date
  - ...and says what to do
- Setting spacing
  - Spacing 0: none
  - Spacing 1: subjects
  - Spacing 2: subheadings
  - Spacing 3: before rules
  - Spacing 4: around rules
  - Spacing 5: everywhere
- Showing a spec's layers
  - showLayers: none should hide the layer paragraph and hide the layer list
  - showLayers: list should hide the layer paragraph and show the layer list
  - showLayers: full should show the layer paragraph and show the layer list
- Showing a scenario's layers
  - showScenarioLayers: none shows no scenario layers
  - showScenarioLayers: partial shows scenarios with only some of a group's layers
  - showScenarioLayers: all shows all scenario layers
- Highlighting layer groups
  - interaction
  - behavior
  - italic
  - bold
  - bold italic
  - blockquote
  - custom prefix
  - scenarios without the group are not highlighted
  - scenarios with both groups are not highlighted
  - Nothing is highlighted in a spec with only one group's layers

<!-- /GherkinSpec -->
