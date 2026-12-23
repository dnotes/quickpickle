// Writes a GherkinSpec's index, an outline of the whole spec in Markdown, between the GherkinSpec
// markers of its README.
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { basename, dirname, relative, resolve, sep } from 'node:path'
import { LAYER_GROUPS, type SpecIssue, type SpecLayer } from './config.js'
import { parseSpec, type Spec, type SpecFeature, type SpecMedia, type SpecScenario } from './parse.js'

export const GHERKINSPEC_VERSION = '1.0-next.0'
/** The index's start marker, with the date it was generated: `2026-12-22`. */
export const startMarker = (date:string) => `<!-- GherkinSpec v${GHERKINSPEC_VERSION} index generated on ${date} -->`
export const END_MARKER = '<!-- /GherkinSpec -->'
// Any version's marker, so an index written by an older one is found and replaced.
const startPattern = /<!-- GherkinSpec\b[^>]*-->/
const endPattern = /<!-- \/GherkinSpec\s*-->/

/** A bullet of the index: a rule, or a scenario, or the scenarios of the same name condensed into it. */
type Bullet = { name:string, layers:string[], behavior:boolean, media:SpecMedia[], children:Bullet[], alone?:boolean }

/** A spec's index, in Markdown, with its links from `readme`, the absolute path of its README. */
export function renderIndex(spec:Spec, readme = resolve(spec.dir, spec.config.readme)) {
  const { layers } = spec.config
  const isBehavior = (layer:string) => layers.some(l => l.name === layer && l.group === 'behavior')

  /**
   * A scenario named like the bullet just above it (ignoring case) is condensed into it: the one
   * before it, or for a rule's first scenario, the rule's. It adds its layers, images and links.
   * A scenario with no name is condensed into the bullet above it, whatever that's named. A Scenario
   * Outline with parameters in its name, like "Writing <n> posts", stays on its own.
   */
  const bullets = (scenarios:SpecScenario[], rule?:Bullet) => {
    const out:Bullet[] = []
    for (const scenario of scenarios) {
      const alone = scenario.outline && /<[^>]+>/.test(scenario.name)
      const above = out.length ? out[out.length - 1] : rule
      let bullet = !alone && above && !above.alone && (!scenario.name || above.name.toLowerCase() === scenario.name.toLowerCase()) ? above : undefined
      if (!bullet) out.push(bullet = { name: scenario.name, layers: [], behavior: false, media: [], children: [], alone })
      for (const layer of scenario.layers) if (!bullet.layers.includes(layer)) bullet.layers.push(layer)
      if (scenario.layers.some(isBehavior)) bullet.behavior = true
      if (rule && scenario.layers.some(isBehavior)) rule.behavior = true
      for (const item of scenario.media) if (!bullet.media.some(m => m.type === item.type && m.uri === item.uri)) bullet.media.push(item)
    }
    return out
  }
  const featureBullets = (f:SpecFeature) => [
    ...bullets(f.scenarios),
    ...f.rules.map(rule => {
      const bullet:Bullet = { name: rule.name, layers: [], behavior: false, media: [...rule.media], children: [] }
      bullet.children = bullets(rule.scenarios, bullet)
      return bullet
    }),
  ]
  const link = (path:string) => encodeURI(relative(dirname(readme), path).split(sep).join('/'))

  /**
   * An image, file or link, as Markdown. With no text of its own, an image's is its line's name, a
   * file's is its name, and a link's is its URL without the protocol.
   */
  const media = ({ type, text, uri, path }:SpecMedia, name:string) => {
    if (path) {
      const local = link(path)
      uri = (local.startsWith('../') ? local : `./${local}`) + (uri.match(/[?#].*$/)?.[0] ?? '')
    }
    if (type === 'image') return `![${text ?? name}](${uri})`
    if (type === 'file') return `[${text ?? basename(uri.replace(/[?#].*$/, ''))}](${uri})`
    return `[${text ?? uri.replace(/^([a-z][a-z0-9+.-]*:)?\/\//i, '').replace(/\/$/, '')}](${uri})`
  }

  const groups = Object.keys(LAYER_GROUPS).map(group => layers.filter(l => l.group === group).map(l => l.name))
  const hasBehavior = layers.some(l => l.group === 'behavior')
  /**
   * A line's text: italic with no behavior layer (if the spec has any), and naming its layers in any
   * group it's in only some of.
   */
  const lineText = (line:Bullet) => {
    const name = !hasBehavior || line.behavior ? line.name : `_${line.name}_`
    const badges = groups.flatMap(group => {
      const mine = group.filter(layer => line.layers.includes(layer))
      return mine.length < group.length ? mine.map(l => ` \`${l.slice(1)}\``) : []
    })
    return name + badges.join('')
  }
  // A description's images, files and links each on a line of their own, apart from the line's name and layers.
  const lines = (line:Bullet, indent:string):string[] => [
    `${indent}- ${lineText(line)}`,
    ...line.media.map(item => `${indent}  <br>${media(item, line.name)}`),
    ...line.children.flatMap(child => lines(child, indent + '  ')),
  ]
  const feature = (heading:string, f:SpecFeature, name:string) => {
    const out = [`${heading} [${name}](${link(f.path)})`, '']
    if (f.media.length) out.push(f.media.map(item => media(item, name)).join('<br>\n'), '')
    for (const line of featureBullets(f)) out.push(...lines(line, ''), '')
    return out
  }

  const out:string[] = []
  if (layers.length) {
    const groups = Object.keys(LAYER_GROUPS) as (keyof typeof LAYER_GROUPS)[]
    out.push(
      '## Layers', '',
      'This Gherkin Spec addresses application functionality in the following layers',
      `of ${groups.map(g => `${g} (${LAYER_GROUPS[g]})`).join(' and ')}:`, '',
    )
    const layerLine = (l:SpecLayer) => `  * \`${l.name}\`${l.description ? `: ${l.description}` : ''}`
    for (const group of groups) {
      const mine = layers.filter(l => l.group === group)
      if (mine.length) out.push(`* ${group[0].toUpperCase()}${group.slice(1)}`, ...mine.map(layerLine))
    }
    out.push('')
  }
  for (const subject of spec.subjects) {
    out.push(...subject.feature ? feature('##', subject.feature, subject.name) : [`## ${subject.name}`, ''])
    for (const facet of subject.facets) out.push(...feature('###', facet, facet.facet))
  }
  return out.join('\n')
}

export type SpecIndex = {
  spec:Spec
  /** The README's absolute path. */
  path:string
  /** The README as it is now ('' if there's none). */
  current:string
  /** The README with the index written in. */
  text:string
  /** Whether the README was (or with `check`, would be) changed. */
  changed:boolean
  /** The spec's errors, and the README's. The index is still written. */
  errors:SpecIssue[]
  warnings:SpecIssue[]
}

/**
 * Writes a spec's index into its README, between its markers, or at its end, or into a new README.
 * With `check`, writes nothing. Throws a SpecConfigError if the spec's file is wrong.
 */
export async function writeIndex({ file, check = false }:{ file:string, check?:boolean }):Promise<SpecIndex> {
  const spec = await parseSpec(file)
  const errors = [...spec.errors]
  const path = resolve(spec.dir, spec.config.readme)
  const current = existsSync(path) ? readFileSync(path, 'utf8') : ''
  const now = new Date()
  const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, '0')).join('-')
  const block = [startMarker(today), '', renderIndex(spec, path), END_MARKER].join('\n')

  let text:string
  const start = current.search(startPattern)
  if (start < 0) text = current ? `${current.replace(/\n*$/, '')}\n\n${block}\n` : `${block}\n`
  else {
    const end = current.slice(start).search(endPattern)
    if (end < 0) {
      errors.push({ type: 'Missing end marker', message: `${spec.config.readme}: Missing end marker: add ${END_MARKER} after the index` })
      text = current
    }
    else text = current.slice(0, start) + block + current.slice(start + end).replace(endPattern, '')
  }

  // The README keeps its index's date until the index changes.
  const undated = (t:string) => t.replace(/(<!-- GherkinSpec\b[^>]*generated on )\d{4}-\d{2}-\d{2}/, '$1')
  if (undated(text) === undated(current)) text = current
  const changed = text !== current
  if (changed && !check) {
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, text)
  }
  return { spec, path, current, text, changed, errors, warnings: spec.warnings }
}
