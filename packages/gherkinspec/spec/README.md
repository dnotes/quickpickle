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
Gherkin Spec.

<!-- GherkinSpec v1.0-next.0 index generated on 2026-12-23 -->

## Layers

This Gherkin Spec addresses application functionality in the following layers
of behavior (what it does) and interaction (how to do it):

* Behavior
  * `@api`: gherkinspec's functions, called in Node
* Interaction
  * `@cli`: the gherkinspec command

## [Subjects](features/subjects-001.feature)

- Using a subject in a feature
  - _...results in a level 2 heading_

- Subjects should be unique
  - Subjects must be unique
  - _...or it is a "Duplicate subject" warning_

- Subjects should be declared
  - Undeclared subjects still parse
  - _...with an "Undeclared subject" warning_

- Subjects are indexed in the configured order
  - _...and output in that order_

- Undeclared subjects are indexed at the end

- Using arbitrary facets on subjects
  - _...results in a level 3 heading_
  - Facets don't require declaration
  - Facets are ordered according to filename
  - Facets may be duplicate

## [Layers](features/layers-001.feature)

- Declaring layers
  - ...in the config
  - Layers may be written with or without the @ symbol
  - _Layers are listed at the start of the index_

- Declaring layer groups - behavior or interaction
  - ...in the config

- A layer with no group is invalid
  - _...and the output shows the error_

- A layer with a non-existent group is invalid
  - _...and the output shows the error_

- Layers must have different names
  - ...or it is a "Duplicate layer" error

- If layers are configured, every scenario must have one
  - ...or it is a "Missing layer" error
  - _...which says where it is_

- If layers are not configured, they are not required

- A scenario inherits the layers of its rule, just like tags
  - A scenario has the layers of its rule

- _Scenarios condensed in the index show all of their layers_

- _Rules and scenarios with only interaction layers are highlighted_
  - _...unless the spec has no behavior layers_

- _A scenario in only some of a group's layers shows them_

## [Features](features/features-001.feature)

- _Rules and scenarios become a two-level list_

- _Adjacent scenarios with the same name are merged_
  - _...even into their rule_
  - _...ignoring case_
  - _...but not with other scenarios between them_

- _A Scenario Outline may also be merged_
  - _...if it has no parameters in the name_
  - _Otherwise, Scenario Outlines are not merged_

## [Descriptions](features/descriptions-001.feature)

- Writing Gherkin descriptions
  - Descriptions can have any text
  - _...which does not show in the index_

- Using images
  - ...with a line break
  - _...results in lines of their own_

- Using files
  - _...results in lines of their own_

- Using links
  - _...results in lines of their own_

- Showing multiple images, files or links
  - Several can be named on the lines under them

- Ordering the assets
  - Assets are stored in the order they were written
  - _...and appear in that order in the spec_

- Using Markdown
  - Markdown can give them text
  - _...which is used as it is_

- Writing relative paths
  - Paths are written relative to the feature file
  - _...and rendered relative to the README in the index_

- Using a specific link protocol

- _Scenarios condensed in the index show all of their images and links_

- Linked files must exist
  - <filetype> must exist
  - _...or it is a "Missing file" error_

## [CLI](features/cli-001.feature)

- _The command finds the spec_
  - _...or is given its file or directory_
  - _...and must be given one when there are several_

- _Errors fail the command_
  - _...and warnings do not_

### [gherkinspec index](features/cli-index-001.feature)

- The index is written into the spec's README
  - _...by "gherkinspec index"_
  - ...which can be anywhere

- The index is written between its markers
  - ...replacing any older index
  - ...or at the end of a README without them
  - ...but not without the end marker

- The index is dated
  - ...and the date changes only when the index does

- Checking the index writes nothing
  - ...and passes when the index is up to date
  - _...and says what to do_

<!-- /GherkinSpec -->
