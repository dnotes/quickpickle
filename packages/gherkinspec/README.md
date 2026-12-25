# gherkinspec

A **GherkinSpec** is an app's feature files, read as its specification: everything the app does,
and how people do it. Your test runner runs it as tests, and `gherkinspec index` writes its
**index**, a Markdown outline of the whole spec, into a README, so people can read the spec without
reading Gherkin.

```sh
npm i -D gherkinspec
npx gherkinspec index           # write the index of the spec here into its README
npx gherkinspec index --check   # in CI: fail if it's out of date, or the spec has errors
```

Requires Node 20.19 or later.

## The spec's file

A spec is described by a `_gherkinspec.yml`, usually beside its features. Its paths are from its
own directory:

```yaml
readme: README.md                 # where the index is written (default: README.md)
features: features/**/*.feature   # the spec's features (default: every .feature and .feature.md file)
layers:                           # the ways its scenarios check the app
  - name: api
    group: behavior               # what the app does
    description: the app's API    # optional
  - name: desktop
    group: interaction            # how people do it
  - name: mobile
    group: interaction
subjects:                         # what the app is about, in the order they're indexed
  - Workspace
  - Budget
markdown:                         # how the index is written
  showLayers: list                # full (with a sentence about the groups) | list | none (default: list)
  showScenarioLayers: partial     # layers after names: partial (of groups a scenario is in only some of) | all | none
  descriptions: 1                 # descriptions written (default: 1): 0 none, 1 subjects' features,
                                  #   2 facets' too, 3 rules' too, 4 scenarios' not in a rule too,
                                  #   5 all scenarios' and Examples tables'
  highlight:                      # scenarios in only one group's layers (default: not highlighted)
    interaction: "_"              # * or _ italic, ** or __ bold, *** both, > blockquote, or text before the name
  spacing: 2                      # blank lines (default: 2): 0 none, 1 around subjects, 2 facets too,
                                  #   3 before rules too, 4 after them too, 5 everywhere
```

Each feature is about a subject: `Feature: Workspace` is the subject's own, and
`Feature: Workspace: Lifecycle` is one of its facets. Every scenario is
tagged with its layers: `@api`, `@desktop`. A Feature's, Rule's or scenario's description can name
images, files and links to show in the index:

```gherkin
Scenario: Opening the Workspaces dialog
  Image: ../screenshots/dialog-workspaces.png
  Files:
    ../../adr/0029-the-window-api.md
  Link: https://example.com/docs
```

## The specification

gherkinspec's own specification is a GherkinSpec: see [its index](https://github.com/dnotes/quickpickle/blob/main/packages/gherkinspec/spec/README.md),
which says everything gherkinspec does, with the details in its feature files.

## Test runners

[QuickPickle](https://github.com/dnotes/quickpickle) runs a GherkinSpec's scenarios once in each of
their layers, when its `gherkinspec` setting names the spec's file, and its `quickpickle spec …` command
runs gherkinspec's commands. Other test runners can read the spec's file with
`parseSpecConfig()`, from `gherkinspec/config`, which doesn't need Node.

## The library

`parseSpec('path/to/_gherkinspec.yml')` reads a whole spec: its subjects in order, each with its own
feature and its facets, each feature's Rules and scenarios with their layers, images, files and links, and
the spec's errors and warnings. `renderIndex(spec)` gives its index, in Markdown.
