// A GherkinSpec's file, _gherkinspec.yml, and the layers it defines. Nothing here may import Node
// modules: test runners like QuickPickle use it in browsers too (`import … from 'gherkinspec/config'`).
import yaml from 'js-yaml'

/**
 * The groups a layer can be in, with what they describe. Every spec has these two, for now:
 * behavior layers check what the app does; interaction layers check how people do it.
 */
export const LAYER_GROUPS = {
  behavior: 'what it does',
  interaction: 'how to do it',
} as const

export type LayerGroup = keyof typeof LAYER_GROUPS

export type SpecLayer = {
  /** The layer's tag: `@api`. (In the file, with or without the "@".) */
  name: string
  group: LayerGroup
  /** Shown after the layer in the spec's list of layers. */
  description?: string
}

/** A _gherkinspec.yml file, filled in and checked. Its paths are from the file's directory. */
export type SpecConfig = {
  /** The Markdown file the spec's index is written into. Default: README.md */
  readme: string
  /** The folder the spec's manual, a web page, is written into. Default: none, so it's written only into a folder it's given. */
  html?: string
  /** The spec's feature files, as globs. Default: every .feature and .feature.md file. */
  features: string[]
  /** The spec's layers. Scenarios are checked in each layer they're tagged with. */
  layers: SpecLayer[]
  /** The spec's subjects, in the order they're indexed. */
  subjects: string[]
  /** How the index is written in Markdown. */
  markdown: MarkdownConfig
}

export type MarkdownConfig = {
  /**
   * The index's list of layers: `full` with a sentence about the groups, `list` (the default) only
   * the list, or `none`.
   */
  showLayers: 'full' | 'list' | 'none'
  /**
   * The layers after a rule's or scenario's name: `partial` (the default) those of any group it's
   * in only some of, `all` every one, or `none`.
   */
  showScenarioLayers: 'partial' | 'all' | 'none'
  /**
   * How the rules and scenarios in only one group's layers are highlighted, by group: `*` or `_`
   * italic, `**` or `__` bold, `***` both, `>` a blockquote, or any other text before the name.
   * Nothing is highlighted by default, or in a spec with only one group's layers.
   */
  highlight: Partial<Record<LayerGroup, string>>
  /**
   * Which lines have blank lines around them: 0 none; 1 subjects; 2 (the default) subheadings too;
   * 3 a blank line before rules too; 4 after them too; 5 everything.
   */
  spacing: 0 | 1 | 2 | 3 | 4 | 5
  /**
   * Which descriptions are written, under their headings or in their list items: 0 none;
   * 1 (the default) subjects' features; 2 subheadings' too; 3 rules' too; 4 scenarios' not in a rule
   * too; 5 all scenarios' and Examples tables'.
   */
  descriptions: 0 | 1 | 2 | 3 | 4 | 5
}

/** A tag, with its "@". */
const tag = (name:string) => name.startsWith('@') ? name : `@${name}`

/** What's wrong with a spec. Its message includes its type: `Foo.feature: Undeclared subject "Foo"…` */
export type SpecIssue = { type:string, message:string }

/** A spec's file that's wrong. */
export class SpecConfigError extends Error implements SpecIssue {
  constructor(public type:string, message:string) { super(message) }
}

/** A _gherkinspec.yml file's contents, filled in and checked. Throws a SpecConfigError when they're wrong. */
export function parseSpecConfig(text:string, file = '_gherkinspec.yml'):SpecConfig {
  const data:any = yaml.load(text) ?? {}
  /** Throws an error whose message starts with its type: `Invalid config: …` or `Missing group for @api: …`. */
  const fail = (type:string, message:string):never => { throw new SpecConfigError(type, `${file}: ${message}`) }
  if (typeof data !== 'object' || Array.isArray(data)) fail('Invalid config', 'Invalid config: it should be a mapping, with subjects: and layers:')

  const subjects = data.subjects ?? []
  if (!Array.isArray(subjects) || subjects.some((d:unknown) => typeof d !== 'string')) fail('Invalid config', 'Invalid config: subjects: should be a list of names')

  const layers:SpecLayer[] = (data.layers ?? []).map((layer:any) => ({ ...layer, name: layer?.name ? tag(String(layer.name)) : '' }))
  const seen = new Set<string>()
  const groups = Object.keys(LAYER_GROUPS).join(', ')
  for (const layer of layers) {
    if (!layer.name) fail('Missing name', 'Missing name: every layer needs a name')
    if (layer.group == null) fail('Missing group', `Missing group for ${layer.name}: give it one of: ${groups}`)
    if (!(layer.group in LAYER_GROUPS)) fail('Invalid group', `Invalid group for ${layer.name}: "${layer.group}" is not one of: ${groups}`)
    if (seen.has(layer.name.toLowerCase())) fail('Duplicate layer', `Duplicate layer: there are two layers named ${layer.name}`)
    seen.add(layer.name.toLowerCase())
  }

  const markdown = data.markdown ?? {}
  if (typeof markdown !== 'object' || Array.isArray(markdown)) fail('Invalid config', 'Invalid config: markdown: should be a mapping, with showLayers: and spacing:')
  const showLayers = markdown.showLayers ?? 'list'
  if (!['full', 'list', 'none'].includes(showLayers)) fail('Invalid config', `Invalid config: markdown.showLayers "${showLayers}" is not one of: full, list, none`)
  const showScenarioLayers = markdown.showScenarioLayers ?? 'partial'
  if (!['partial', 'all', 'none'].includes(showScenarioLayers)) fail('Invalid config', `Invalid config: markdown.showScenarioLayers "${showScenarioLayers}" is not one of: partial, all, none`)
  const highlight = markdown.highlight ?? {}
  if (typeof highlight !== 'object' || Array.isArray(highlight)) fail('Invalid config', `Invalid config: markdown.highlight: should be a mapping, with ${groups}`)
  for (const [group, style] of Object.entries(highlight)) {
    if (!(group in LAYER_GROUPS)) fail('Invalid config', `Invalid config: markdown.highlight.${group}: "${group}" is not one of: ${groups}`)
    if (typeof style !== 'string' || !style) fail('Invalid config', `Invalid config: markdown.highlight.${group} should be text, like "_" (quote * and > in YAML)`)
  }
  const descriptions = markdown.descriptions ?? 1
  if (![0, 1, 2, 3, 4, 5].includes(descriptions)) fail('Invalid config', `Invalid config: markdown.descriptions "${descriptions}" is not a number from 0 to 5`)
  const spacing = markdown.spacing ?? 2
  if (![0, 1, 2, 3, 4, 5].includes(spacing)) fail('Invalid config', `Invalid config: markdown.spacing "${spacing}" is not a number from 0 to 5`)

  if (data.html != null && (typeof data.html !== 'string' || !data.html)) fail('Invalid config', 'Invalid config: html: should be the folder the manual is written into, like manual')
  const features = data.features ?? ['**/*.feature', '**/*.feature.md']
  return {
    readme: data.readme ?? 'README.md',
    html: data.html,
    features: Array.isArray(features) ? features : [features],
    layers,
    subjects,
    markdown: { showLayers, showScenarioLayers, highlight, spacing, descriptions },
  }
}
