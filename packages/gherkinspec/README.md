# Gherkin Spec

`npx gherkinspec init`

This program is a library of tools and an associated CLI for parsing Gherkin feature files as a
Gherkin Spec.

A Gherkin Spec is an adaptation and extension of Gherkin syntax for the purpose of creating 
executable specifications that describe, define, and verify all the behavior of an application.
It is primarily intended for web applications and similar programs with an API that mediates
behavior and one or more user interfaces for interacting with that functionality.

The words "describe", "define" and "verify" have specific meaning. Gherkin syntax:

* `describes` functionality in simple human language, for humans
* `defines` functionality in that any behavior not in the spec is unsupported or a bug
* `verifies` functionality in that human language descriptions run as a test against the code

What separates a Gherkin Spec from other Gherkin implementations with Cucumber--aside from a lack
of focus on specific collaborative authoring methods--is a set of conventions, extensions, and
tools to facilitate the following:

* Testing behavior of API and UI layers together, in language appropriate to each layer
* Creating an index for the entire spec that reads like an instruction manual
* Using shared step libraries for common layers, each used appropriately for its own domain

<!-- GherkinSpec v0.1.0 index generated on 2026-12-28 -->

## Layers

* Behavior
  * `@api`: gherkinspec's functions, called in Node
* Interaction
  * `@cli`: the gherkinspec command
  * `@markdown`: the index, as it's written in Markdown
  * `@html`: the manual, the spec as a web page

## [Subjects](spec/features/subjects-001.feature)

Subjects are the top-level concerns of your application, and the major headings
in the spec index. Most often they should be nouns, with features describing
what can be done with them and how to do it (verbs), or different states or
characteristics (adjectives) that describe the subject.

- Using a subject in a feature
  - ...results in a level 2 heading `@markdown` `@html`
- Subjects should be unique
  - ...or it is a "Duplicate subject" warning `@cli`
- Subjects should be declared
  - Undeclared subjects still parse
  - ...with an "Undeclared subject" warning `@cli`
- Subjects are indexed in the configured order
  - ...and output in that order `@markdown` `@html`
- Undeclared subjects are indexed at the end
- Using arbitrary subheadings on subjects
  - ...results in a level 3 heading `@markdown` `@html`
  - Subheadings don't require declaration
  - Subheadings are ordered according to filename
  - Subheadings may be duplicate

## [Layers](spec/features/layers-001.feature)

Layers are the ways a spec's scenarios check the app, named by their tags.
Behavior layers (like "api") check what the app does; interaction layers
(like "desktop" or "mobile") check how people do it. A test runner like
QuickPickle runs each scenario once in each of its layers.

- Declaring layers
  - ...in the config
  - Layers may be written with or without the @ symbol
  - Layers are listed at the start of the index `@markdown` `@html`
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

## [Features](spec/features/features-001.feature)

Features follow Gherkin syntax; the only difference is how they
appear in the GherkinSpec index.

- Rules and scenarios become a two-level list `@markdown` `@html`
- Adjacent scenarios with the same name are merged `@markdown` `@html`
  - ...even into their rule `@markdown` `@html`
  - ...ignoring case `@markdown` `@html`
  - ...but not with other scenarios between them `@markdown` `@html`
- A Scenario Outline may be merged
  - ...if it has no parameters in the name `@markdown` `@html`
  - ...or if it is tagged with `@spec:merge` `@markdown` `@html`
  - Otherwise, Scenario Outlines are not merged `@markdown` `@html`
- Converting Gherkin to Markdown
  - Scenario Outline parameters show as code `@markdown` `@html`
  - HTML elements are escaped `@markdown` `@html`
  - List delineators are escaped `@markdown` `@html`
  - Numbered lists are escaped `@markdown` `@html`
  - Thematic breaks are escaped `@markdown` `@html`

## [Descriptions](spec/features/descriptions-001.feature)

In Gherkin, any feature, rule, scenario or example may have arbitrary
descriptive text after the declaration line. A GherkinSpec extends
these arbitrary descriptions in the following ways:

- Writing Gherkin descriptions
  - Descriptions can have any text
- Descriptions are written in Markdown `@markdown` `@html`
  - ...but HTML is escaped and shown as text for the manual `@html`
- Choosing which descriptions are written in the Readme
  - Descriptions 0: none `@markdown`
  - Descriptions 1: Subjects `@markdown`
  - Descriptions 2: Subheadings `@markdown`
  - Descriptions 3: Rules `@markdown`
  - Descriptions 4: top-level Scenarios and Examples `@markdown`
  - Descriptions 5: all Scenarios and Examples `@markdown`
  - Descriptions 5: all Scenario Outlines `@markdown`
  - Descriptions 5: Example tables `@markdown`
  - ...but the manual shows all of them `@html`
  - A feature's description is written under its heading `@markdown` `@html`
  - ...and a rule's or scenario's in its list item `@markdown` `@html`
  - A scenario outline's description is only printed once, even if it is expanded `@markdown` `@html`

### [Assets](spec/features/descriptions-002-assets.feature)

- Using images
  - ...with a line break
  - ...results in lines of their own `@markdown` `@html`
- Using files
  - ...results in lines of their own `@markdown` `@html`
- Using links
  - ...results in lines of their own `@markdown` `@html`
- Showing multiple images, files or links
  - Several can be named on the lines under them
- Ordering the assets
  - Assets are stored in the order they were written
  - ...and appear in that order in the spec `@markdown` `@html`
- Using Markdown
  - Markdown can give them text
  - ...which is used as it is `@markdown` `@html`
- Writing relative paths
  - Paths are written relative to the feature file
  - ...and rendered relative to the README in the index `@markdown`
  - ...and relative to the manual's folder in the manual `@html`
  - Markdown images and links in a description's text work the same way `@markdown`
  - ...in the manual, too `@html`
- Using a specific link protocol
- Scenarios condensed in the index show all of their images and links `@markdown` `@html`
- Linked files must exist
  - Images must exist
  - Files must exist
  - ...or it is a "Missing file" error `@cli`
- Linked files must be in the project
  - ...or it is a "Not allowed" error `@cli`
  - Outside a repository, the project is the spec's directory
  - A symbolic link counts where it leads
- Secret files can't be linked
  - ...files in .gitignore
  - ...files in .git
  - Checking needs git, in a repository `@cli`
- Assets in a description with other text are written with it `@markdown` `@html`
  - ...or on lines of their own when it isn't written `@markdown` `@html`
- Assets by themselves are always on lines of their own
  - ...even when their descriptions are written `@markdown` `@html`

## [CLI](spec/features/cli-001.feature)

The gherkinspec command has tools for working with a spec. Each command is
a subheading of this subject, and `gherkinspec --help` lists them.

- The command finds the spec `@cli`
  - ...or is given its file or directory `@cli`
  - ...and must be given one when there are several `@cli`
- Errors fail the command `@cli`
  - ...and warnings do not `@cli`

### [gherkinspec index](spec/features/cli-001-index.feature)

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

### [gherkinspec html](spec/features/cli-002-html.feature)

- Creating the manual
  - ...with `gherkinspec html` `@cli`
  - ...or into the folder it's given `@cli`
  - ...but not without a folder `@cli`
  - The folder must be empty
  - ...or contain a previous version of the manual
  - ...or it is a "Not a manual" error `@cli`
- Showing the spec's images and files
  - ...and the README's images and links
- Copying assets into the manual
  - ...with `--copy-assets` `@cli`
  - Files in the README are included
  - Files are copied to the `assets` folder
  - Each file is copied only once

### [gherkinspec json](spec/features/cli-003-json.feature)

- The spec is written as JSON
  - ...by `gherkinspec json` `@cli`
  - ...or to a file `@cli`
- The JSON is the same on every machine
  - Paths are from the spec's directory
  - The Gherkin AST is left out

### [gherkinspec init](spec/features/cli-004-init.feature)

- Questions the init script asks
  - ...with default answers `@cli`
  - ...with a custom spec folder `@cli`
  - ...with custom layers `@cli`
  - The script won't ask for a package name if one is obvious `@cli`
  - ...or if there is already a README `@cli`
- Creating a spec `@cli`
  - ...in docs/spec, where there's a docs folder `@cli`
  - ...but never over an existing spec `@cli`
  - ...with custom folders `@cli`
  - ...with custom layers `@cli`
- Creating the Features folder `@cli`
- Creating the Manual folder `@cli`
  - ...but not if its folder is cleared `@cli`
  - ...and adding a new .gitignore `@cli`
  - ...and adding to an existing .gitignore `@cli`
- Creating a new README
  - ...with no package name `@cli`
  - ...with the package name it's given `@cli`
  - ...with a package name and description from package.json `@cli`
- Adding to an existing README `@cli`
- Writing the guide for agents and contributors `@cli`
- Writing the first Subject `@cli`
- Running the script without a terminal `@cli`
  - ...fails when there are questions left `@cli`
- Checking the project
  - Checking the features already there `@cli`
  - ...and the README `@cli`
  - ...and any QuickPickle configuration `@cli`

### [gherkinspec guide](spec/features/cli-005-guide.feature)

- Writing the guide `@cli`
- Linking it for agents and contributors
  - Linking it for agents `@cli`
  - ...in CLAUDE.md, where there is one `@cli`
  - ...but only in AGENTS.md, where CLAUDE.md imports it `@cli`
  - ...and for contributors, in CONTRIBUTING.md `@cli`
  - ...after what's in the file already `@cli`
  - ...replacing only what's between the markers `@cli`
- Checking whether they're up to date `@cli`
  - ...with --check, which fails if one isn't `@cli`
- Updating what's out of date `@cli`
  - ...but asking before replacing a guide that's been changed `@cli`
  - ...which is kept if the answer is no `@cli`

## [Manual](spec/features/manual-001.feature)

Gherkin Spec is made to build an application manual that documents everything
an application does and how a person does it. The gherkinspec CLI builds an
HTML page (the Manual), which works with or without JS. It is built directly
from the Gherkin tests so it is always up-to-date with the actual behavior of
the application.

- Screen layouts
  <br>![Screen layouts](./spec/screenshots/manual-layout-desktop-light.png)
  - desktop `@html`
  - tablet `@html`
  - mobile `@html`
- Showing or hiding the Index `@html`
  - The Index starts out hidden on mobile devices `@html`
    <br>![The Index starts out hidden on mobile devices](./spec/screenshots/manual-layout-mobile-light.png)
  - ...but shows as a sidebar for larger screens `@html`
- Opening the settings menu `@html`
  - ...which closes with "Settings" again on larger screens `@html`
- Linking to the repository `@html`
  - ...or to its package's folder `@html`
  - There is no link if the package.json does not have a repository field `@html`
- Descriptions
  - ...are shown by default `@html`
  - ...sticky on large screens `@html`
  - ...but not on mobile `@html`
- Descriptions settings
  - Hiding all descriptions `@html`
  - Showing descriptions `@html`
  - Making descriptions sticky `@html`
- Readme file text `@html`

### [Index](spec/features/manual-002-index.feature)

- Going to a scenario `@html`
  - ...from the Index screen, on small screens `@html`
  - ...even without JavaScript `@html`
- Following along `@html`
  - ...marking the top scenario, even when the next is short `@html`
  - ...or the rule, for the scenario merged into it `@html`
- Collapsing subjects and subheadings `@html`
- Resizing the Index `@html`
  - ...or with the arrow keys `@html`

### [Details](spec/features/manual-003-details.feature)

- Reading Gherkin as in an IDE `@html`
  - ...with its strings highlighted `@html`
  - ...naming rules and scenarios without their keywords `@html`

### [Layers](spec/features/manual-004-layers.feature)

- Seeing a scenario's layers `@html`
- Highlighting layers
  - Highlighting behavior `@html`
  - Highlighting @api `@html`
  - Highlighting interaction `@html`
  - Highlighting @ui `@html`
  - ...in the group's color `@html`
  - A group's highlight turns its layers' off `@html`
  - A rule is highlighted only for the scenario merged into it `@html`
- Hiding a layer `@html`

### [Headers](spec/features/manual-005-headers.feature)

- Seeing where you are `@html`
  - ...even without JavaScript `@html`
  - ...with the scenario's name right below its rule's `@html`

### [Backgrounds](spec/features/manual-006-backgrounds.feature)

- Seeing a rule's Background `@html`
  - ...or only its feature's, when the rule has none `@html`
  - ...collapsed in the rule, without JavaScript `@html`
- Reading beside the Background `@html`
  - ...which changes from rule to rule `@html`
  - ...and stays in place while its rule is read, however long it is `@html`
  - ...or says "No Background.", where there's none `@html`
  - ...or fills the screen `@html`
- Reading below the Background `@html`
  - ...which shows when it has more steps than fit `@html`
  - ...or fills the screen, on small screens too `@html`
- Choosing where Backgrounds show `@html`
  - ...or expanded above them `@html`
  - ...but not beside them on mobile devices `@html`
  - ...but only with JavaScript `@html`
- Resizing the Background `@html`

### [Scenario Outlines](spec/features/manual-007-scenario-outlines.feature)

- Reading a Scenario Outline `@html`
  - ...with the first example's values, with JavaScript `@html`
  - ...with its Examples tables scrolling sideways `@html`
- Choosing an example `@html`
  - ...with the arrow keys `@html`
  - ...or from the Index `@html`

<!-- /GherkinSpec -->

