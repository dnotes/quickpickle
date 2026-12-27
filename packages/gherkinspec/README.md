# gherkinspec

A **GherkinSpec** is an app's feature files, read as its specification: everything the app does,
and how people do it. Your test runner runs it as tests, and `gherkinspec index` writes its
**index**, a Markdown outline of the whole spec, into a README, so people can read the spec without
reading Gherkin. `gherkinspec html` writes the spec's manual, a web page in a folder, and `gherkinspec json` prints it as JSON.

```sh
npm i -D gherkinspec
npx gherkinspec index           # write the index of the spec here into its README
npx gherkinspec index --check   # in CI: fail if it's out of date, or the spec has errors
npx gherkinspec html            # write the spec's manual, a web page, into its folder
npx gherkinspec html --copy-assets  # ...with the images and files it shows, to publish the folder
npx gherkinspec json            # print the spec as JSON (--out spec.json to write it to a file)
```

Requires Node 20.19 or later.

## The spec's file

A spec is described by a `_gherkinspec.yml`, usually beside its features. Its paths are from its
own directory:

```yaml
readme: README.md                 # where the index is written (default: README.md)
html: manual                      # the folder the manual is written into (default: manual)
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
tagged with its layers: `@api`, `@desktop`. Descriptions are Markdown. A Feature's, Rule's or
scenario's description can name images, files and links to show in the index:

```gherkin
Scenario: Opening the Workspaces dialog
  Image: ../screenshots/dialog-workspaces.png
  Files:
    ../../adr/0029-the-window-api.md
  Link: https://example.com/docs
```

Their paths, and those of the images and links in a description's Markdown, are from the feature
file; the index and the manual change them to be from where they're written. They must be in the
project: the git repository the spec is in, or else the spec's directory. Secrets can't be linked:
files git ignores, anything in `.git`, `.env` files, and keys (`.pem`, `.key`).

## The manual

`gherkinspec html` writes the spec's manual: a web page, the `index.html` in its folder, which people
can read to understand how the app behaves. It needs no server: it can be opened from its folder, and
it shows the spec's images and files where they are. With `--copy-assets`, they're copied into the
folder's `assets` folder, at their paths in the project, so the folder can be published by itself, as
on GitHub Pages or Cloudflare Pages. The folder must be empty, or hold a manual gherkinspec wrote;
nothing in it is ever deleted, so for a clean manual, delete the folder first. Since it can be written
at any time, it's best kept out of git (`manual/` in `.gitignore`) and written where it's published,
as in CI. All of the README's text, without its index, is its front page. The
whole spec is on it, and the Sidebar links to every subject, facet, rule and scenario: a link scrolls
to its place. Each subject's banner, with its name and description, sticks while it's being read on
larger screens, and below it, each facet's. With JavaScript, the Sidebar follows the page, marking
what's being read.

The App bar, in the top right corner on larger screens and across the bottom on small ones, has the
same buttons on each: Show or Hide Index, Settings, and on small screens, Manual. On larger screens the
Index is a sidebar, shown at first, and the Settings open below the App bar; on small screens, the
Index or the Settings cover the manual until Manual is clicked. The Settings choose whether
descriptions are hidden, shown, or sticky (Automatic, at first: sticky on larger screens, shown on
small ones), and highlight a layer group's or a layer's scenarios, in the group's color, and show or
hide each layer's.

Its Gherkin is written as in an IDE, indented as in a feature file, and the page is dark when the
system is. Rules and scenarios are shown by name, with each scenario's layers at the end of its name;
the rule's name and the scenario's name stick below the banner. A Scenario Outline shows its
parameters and its Examples tables, which scroll sideways; with JavaScript, the values of the example
chosen.

Each rule's Background steps are collapsed in it. With JavaScript, where the page is wide, they're
open in a pane beside its scenarios, past a divider that can be dragged. The pane stays in place on
the screen, showing the Background of the rule being read, or "No Background.", so a long one adds no
room between rules. Steps that don't fit scroll in it, and it shows when there are more. Elsewhere,
they stick above the scenarios, collapsed, and open to at most 5 lines. The Settings' "Backgrounds"
choice puts them above the scenarios, collapsed or expanded, or in the pane (not on small screens).
A button shows the Background full screen.

It works without JavaScript, in browsers since 2023. Its links are made from names, so renaming a rule
or scenario changes them.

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
the spec's errors and warnings. `renderIndex(spec)` gives its index, in Markdown, `renderHtml(spec)`
its manual, and `specJson(spec)` its JSON.
