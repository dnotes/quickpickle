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
  * `@markdown`: the index, as it's written in Markdown

## [Subjects](features/subjects-001.feature)

Subjects are the top-level concerns of your application, and the major headings
in the spec index. Most often they should be nouns, with features describing
what can be done with them and how to do it (verbs), or different states or
characteristics (adjectives) that describe the subject.

- Using a subject in a feature
  - ...results in a level 2 heading `@markdown`
- Subjects should be unique
  - ...or it is a "Duplicate subject" warning `@cli`
- Subjects should be declared
  - Undeclared subjects still parse
  - ...with an "Undeclared subject" warning `@cli`
- Subjects are indexed in the configured order
  - ...and output in that order `@markdown`
- Undeclared subjects are indexed at the end
- Using arbitrary facets on subjects
  - ...results in a level 3 heading `@markdown`
  - Facets don't require declaration
  - Facets are ordered according to filename
  - Facets may be duplicate

## [Layers](features/layers-001.feature)

Layers are the ways a spec's scenarios check the app, named by their tags.
Behavior layers (like "api") check what the app does; interaction layers
(like "desktop" or "mobile") check how people do it. A test runner like
QuickPickle runs each scenario once in each of its layers.

- Declaring layers
  - ...in the config
  - Layers may be written with or without the @ symbol
  - Layers are listed at the start of the index `@markdown`
- Declaring layer groups - behavior or interaction
  - ...in the config
- A layer with no group is invalid
  - ...and the output shows the error `@cli`
- A layer with a non-existent group is invalid
  - ...and the output shows the error `@cli`
- Layers must have different names
  - ...or it is a "Duplicate layer" error `@cli`
- If layers are configured, every scenario must have one
  - ...or it is a "Missing layer" error
  - ...and it names the scenario `@cli`
- If layers are not configured, they are not required
- A scenario inherits the layers of its rule, just like tags
  - A scenario has the layers of its rule

## [Features](features/features-001.feature)

Features follow Gherkin syntax; the only difference is how they
appear in the GherkinSpec index.

- Rules and scenarios become a two-level list `@markdown`
- Adjacent scenarios with the same name are merged `@markdown`
  - ...even into their rule `@markdown`
  - ...ignoring case `@markdown`
  - ...but not with other scenarios between them `@markdown`
- A Scenario Outline may be merged
  - ...if it has no parameters in the name `@markdown`
  - ...or if it is tagged with `@spec:merge` `@markdown`
  - Otherwise, Scenario Outlines are not merged `@markdown`
- Converting Gherkin to Markdown
  - Scenario Outline parameters show as code `@markdown`
  - HTML elements are escaped `@markdown`
  - List delineators are escaped `@markdown`
  - Numbered lists are escaped `@markdown`
  - Thematic breaks are escaped `@markdown`

## [Descriptions](features/descriptions-001.feature)

In Gherkin, any feature, rule, scenario or example may have arbitrary
descriptive text after the declaration line. A GherkinSpec extends
these arbitrary descriptions in the following ways:

- Writing Gherkin descriptions
  - Descriptions can have any text
- Choosing which descriptions show
  - Descriptions 0: none `@markdown`
  - Descriptions 1: Subjects `@markdown`
  - Descriptions 2: Facets / Subheadings `@markdown`
  - Descriptions 3: Rules `@markdown`
  - Descriptions 4: top-level Scenarios and Examples `@markdown`
  - Descriptions 5: all Scenarios and Examples `@markdown`
  - Descriptions 5: all Scenario Outlines `@markdown`
  - Descriptions 5: Example tables `@markdown`
  - A feature's description is written under its heading `@markdown`
  - ...and a rule's or scenario's in its list item `@markdown`
  - A scenario outline's description is only printed once, even if it is expanded `@markdown`

### [Assets](features/descriptions-002-assets.feature)

- Using images
  - ...with a line break
  - ...results in lines of their own `@markdown`
- Using files
  - ...results in lines of their own `@markdown`
- Using links
  - ...results in lines of their own `@markdown`
- Showing multiple images, files or links
  - Several can be named on the lines under them
- Ordering the assets
  - Assets are stored in the order they were written
  - ...and appear in that order in the spec `@markdown`
- Using Markdown
  - Markdown can give them text
  - ...which is used as it is `@markdown`
- Writing relative paths
  - Paths are written relative to the feature file
  - ...and rendered relative to the README in the index `@markdown`
- Using a specific link protocol
- Scenarios condensed in the index show all of their images and links `@markdown`
- Linked files must exist
  - Images must exist
  - Files must exist
  - ...or it is a "Missing file" error `@cli`
- Assets in a description with other text are written with it `@markdown`
  - ...or on lines of their own when it isn't written `@markdown`
- Assets by themselves are always on lines of their own
  - ...even when their descriptions are written `@markdown`

## [CLI](features/cli-001.feature)

The gherkinspec command has tools for working with a spec. Each command is
a facet of this subject, and `gherkinspec --help` lists them.

- The command finds the spec `@cli`
  - ...or is given its file or directory `@cli`
  - ...and must be given one when there are several `@cli`
- Errors fail the command `@cli`
  - ...and warnings do not `@cli`

### [gherkinspec index](features/cli-001-index.feature)

- The index is written into the spec's README
  - ...by `gherkinspec index` `@cli`
  - ...which can be anywhere
- The index is written between its markers
  - ...replacing any older index
  - ...or at the end of a README without them
  - ...but not without the end marker
- The index is dated
  - ...and the date changes only when the index does
- Checking the index writes nothing
  - ...and passes when the index is up to date
  - ...and says what to do `@cli`
- Setting spacing
  - Spacing 0: none `@markdown`
  - Spacing 1: subjects `@markdown`
  - Spacing 2: subheadings `@markdown`
  - Spacing 3: before rules `@markdown`
  - Spacing 4: around rules `@markdown`
  - Spacing 5: everywhere `@markdown`
- Showing a spec's layers
  - showLayers: none should hide the layer paragraph and hide the layer list `@markdown`
  - showLayers: list should hide the layer paragraph and show the layer list `@markdown`
  - showLayers: full should show the layer paragraph and show the layer list `@markdown`
- Showing a scenario's layers
  - showScenarioLayers: none shows no scenario layers `@markdown`
  - showScenarioLayers: partial shows scenarios with only some of a group's layers `@markdown`
  - showScenarioLayers: all shows all scenario layers `@markdown`
- Highlighting layer groups
  - interaction `@markdown`
  - behavior `@markdown`
  - italic `@markdown`
  - bold `@markdown`
  - bold italic `@markdown`
  - blockquote `@markdown`
  - custom prefix `@markdown`
  - scenarios without the group are not highlighted `@markdown`
  - scenarios with both groups are not highlighted `@markdown`
  - Nothing is highlighted in a spec with only one group's layers `@markdown`

<!-- /GherkinSpec -->
