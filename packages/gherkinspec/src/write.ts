// Writes a GherkinSpec's index, an outline of the whole spec in Markdown, between the GherkinSpec
// markers of its README.
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { basename, dirname, relative, resolve, sep } from 'node:path'
import { LAYER_GROUPS, type SpecIssue, type SpecLayer } from './config.js'
import { hasText, isLocalUri, parseSpec, replaceMarkdownUris, type Spec, type SpecDescription, type SpecFeature, type SpecMedia, type SpecScenario } from './parse.js'

/** gherkinspec's version, from its package.json. */
export const GHERKINSPEC_VERSION:string = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version
/** The index's start marker, with the date it was generated: `2026-12-22`. */
export const startMarker = (date:string) => `<!-- GherkinSpec v${GHERKINSPEC_VERSION} index generated on ${date} -->`
export const END_MARKER = '<!-- /GherkinSpec -->'
// Any version's marker, so an index written by an older one is found and replaced.
const startPattern = /<!-- GherkinSpec\b[^>]*-->/
const endPattern = /<!-- \/GherkinSpec\s*-->/

/**
 * A name as Markdown, so it shows as it was written. Outside its code spans, a `<` is escaped, so
 * `<b>` isn't read as HTML, and so is a `]` in a link's text. A Scenario Outline's parameters show
 * as code: `<n>`. A bullet's name is escaped if it starts like Markdown that would replace it: a list
 * item, blockquote or heading (`- `, `1. `, `> `, `# `), a thematic break (`---`) or a code fence.
 * `escape` is more characters to escape: the `*` of a name in `*…*`.
 */
export function markdownText(name:string, { outline = false, link = false, bullet = false, escape = '' } = {}) {
  const outsideCode = (text:string, f:(part:string) => string) => text.split(/(`[^`]*`)/).map((part, i) => i % 2 ? part : f(part)).join('')
  let text = outline ? outsideCode(name, part => part.replace(/<[^<>]+>/g, '`$&`')) : name
  const special = new Set(['<', ...link ? [']'] : [], ...escape])
  text = outsideCode(text, part => [...part].map(c => special.has(c) ? `\\${c}` : c).join(''))
  if (bullet) text = text
    .replace(/^(\d+)([.)])(?=\s|$)/, '$1\\$2')
    .replace(/^([-+*>#])(?=\s|$)|^(?=([-*_])(?:\s*\2){2,}\s*$)|^(?=`{3}|~{3})/, '\\$1')
  return text
}

/**
 * A bullet of the index: a rule, or a scenario, or the scenarios of the same name condensed into it.
 * An Outline's line keeps its parameters: "Writing <n> posts".
 */
type Bullet = { name:string, layers:string[], media:SpecMedia[], descriptions:SpecDescription[], children:Bullet[], outline?:boolean }

/** A spec's index, in Markdown, with its links from `readme`, the absolute path of its README. */
export function renderIndex(spec:Spec, readme = resolve(spec.dir, spec.config.readme)) {
  const { layers, markdown } = spec.config

  /**
   * Adds a description to a bullet: written in it, if its level is shown and it has text. Otherwise
   * its images, files and links are, each on a line of its own.
   */
  const describe = (bullet:Bullet, description:SpecDescription, level:number) => {
    if (markdown.descriptions >= level && hasText(description)) return bullet.descriptions.push(description)
    for (const item of description.filter(part => typeof part !== 'string').flat()) {
      if (!bullet.media.some(m => m.type === item.type && m.uri === item.uri)) bullet.media.push(item)
    }
  }

  /**
   * A scenario named like the bullet just above it (ignoring case) is condensed into it: the one
   * before it, or for a rule's first scenario, the rule's. It adds its layers, images, files and links.
   * A scenario with no name is condensed into the bullet above it, whatever that's named. A Scenario
   * Outline with parameters in its name, like "Writing <n> posts", is a line for each of its
   * examples, with their values in its name, unless it's tagged @spec:merge. Then its description is
   * on its first line, and each Examples table's on the first line of its examples.
   */
  const bullets = (scenarios:SpecScenario[], rule?:Bullet) => {
    const out:Bullet[] = []
    for (const scenario of scenarios) {
      const params = scenario.outline && /<[^>]+>/.test(scenario.name)
      const merged = params && scenario.tags.some(tag => tag.toLowerCase() === '@spec:merge')
      // Each line's name, with the descriptions written on it.
      const lines:{ name:string, descriptions:SpecDescription[] }[] = params && !merged
        ? scenario.examplesTables.flatMap((table, t) => table.examples.map((row, i) => ({
          name: scenario.name.replace(/<([^<>]+)>/g, (param, name) => row[name] ?? param),
          descriptions: [...!t && !i ? [scenario.description] : [], ...!i ? [table.description] : []],
        })))
        : [{ name: scenario.name, descriptions: [scenario.description, ...scenario.examplesTables.map(t => t.description)] }]
      for (const { name, descriptions } of lines) {
        const above = out.length ? out[out.length - 1] : rule
        let bullet = above && (!name || above.name.toLowerCase() === name.toLowerCase()) ? above : undefined
        if (!bullet) out.push(bullet = { name, layers: [], media: [], descriptions: [], children: [], outline: merged })
        for (const layer of scenario.layers) if (!bullet.layers.includes(layer)) bullet.layers.push(layer)
        // A scenario's description is level 4, or 5 in a rule; an Examples table's is level 5.
        descriptions.forEach(d => describe(bullet!, d, d === scenario.description && !rule ? 4 : 5))
      }
    }
    return out
  }
  const featureBullets = (f:SpecFeature) => [
    ...bullets(f.scenarios),
    ...f.rules.map(rule => {
      const bullet:Bullet = { name: rule.name, layers: [], media: [], descriptions: [], children: [] }
      describe(bullet, rule.description, 3)
      bullet.children = bullets(rule.scenarios, bullet)
      return bullet
    }),
  ]
  const link = (path:string) => encodeURI(relative(dirname(readme), path).split(sep).join('/'))
  /** A local file's link from the README, which starts with `./` or `../`. */
  const localLink = (path:string) => {
    const local = link(path)
    return local.startsWith('../') ? local : `./${local}`
  }
  // The folder of the feature being written: its descriptions' paths are from it.
  let from = spec.dir

  /**
   * An image, file or link, as Markdown. With no text of its own, an image's is its line's name, a
   * file's is its name, and a link's is its URL without the protocol.
   */
  const media = ({ type, text, uri, path }:SpecMedia, name:string) => {
    if (path) uri = localLink(path) + (uri.match(/[?#].*$/)?.[0] ?? '')
    // Text written in the description is Markdown already.
    const label = (fallback:string) => text ?? markdownText(fallback, { link: true })
    if (type === 'image') return `![${label(name)}](${uri})`
    if (type === 'file') return `[${label(basename(uri.replace(/[?#].*$/, '')))}](${uri})`
    return `[${label(uri.replace(/^([a-z][a-z0-9+.-]*:)?\/\//i, '').replace(/\/$/, ''))}](${uri})`
  }

  /**
   * A rule's or scenario's layers, after its name: with `partial`, those of any group it's in only
   * some of. In the spec's order.
   */
  const scenarioLayers = (line:Bullet) => layers.map(l => l.name).filter(name => {
    if (!line.layers.includes(name) || markdown.showScenarioLayers === 'none') return false
    if (markdown.showScenarioLayers === 'all') return true
    const group = layers.filter(l => l.group === layers.find(l => l.name === name)!.group)
    return group.some(l => !line.layers.includes(l.name))
  }).map(name => ` \`${name}\``).join('')

  /**
   * A rule's or scenario's name, highlighted if it and everything in it are in only one group's
   * layers, and the spec has another group's: `_Example_`, `> Example`, `↳ Example`.
   */
  const allLayers = (line:Bullet):string[] => [...line.layers, ...line.children.flatMap(allLayers)]
  const groupOf = (layer:string) => layers.find(l => l.name === layer)!.group
  const bulletName = (line:Bullet) => {
    const mine = allLayers(line)
    const group = mine.length && mine.every(l => groupOf(l) === groupOf(mine[0])) ? groupOf(mine[0]) : undefined
    const style = group && layers.some(l => l.group !== group) ? markdown.highlight[group] : undefined
    const text = (prefix = '', escape = '') => markdownText(prefix + line.name, { outline: line.outline, bullet: true, escape })
    if (!style) return text()
    if (['*', '_', '**', '__', '***'].includes(style)) return style + text('', style[0]) + style
    return style === '>' ? `> ${text()}` : text(`${style} `)
  }

  /**
   * A description's lines, with its images, files and links in their places: those of one line of it
   * on lines of their own. The paths of the images and links in its text are changed to be from the README.
   */
  const descriptionLines = (description:SpecDescription, name:string) => {
    const text = replaceMarkdownUris(description.filter((part):part is string => typeof part === 'string'), uri => {
      if (!isLocalUri(uri)) return undefined
      const [, path, rest] = uri.match(/^([^?#]*)(.*)$/)!
      try { return localLink(resolve(from, decodeURI(path))) + rest }
      catch { return undefined }
    })
    let line = 0
    return description.flatMap(part => typeof part === 'string' ? [text[line++]]
      : part.map((item, i) => media(item, name) + (i < part.length - 1 ? '<br>' : '')))
  }

  /**
   * The index's blocks, each at its level: 1 a subject, 2 a subheading, 3 a rule or a scenario not in a
   * rule, 4 a scenario in a rule. A block's parts, like a heading and its feature's images, are
   * apart like blocks after it.
   */
  const blocks:{ level:number, parts:string[][], described?:boolean }[] = []
  const bullet = (line:Bullet, level:number) => {
    const indent = level > 3 ? '  ' : ''
    // Images, files and links not written in a description each on a line of their own, after the
    // name; then its descriptions, each a paragraph or more of the list item.
    blocks.push({ level, parts: [[
      `${indent}- ${bulletName(line)}${scenarioLayers(line)}`,
      ...line.media.map(item => `${indent}  <br>${media(item, line.name)}`),
      ...line.descriptions.flatMap(d => ['', ...descriptionLines(d, line.name).map(l => l && `${indent}  ${l}`)]),
    ]], described: line.descriptions.length > 0 })
    for (const child of line.children) bullet(child, level + 1)
  }
  const feature = (level:number, f:SpecFeature, name:string) => {
    from = dirname(f.path)
    const heading = `${'#'.repeat(level + 1)} [${markdownText(name, { link: true })}](${link(f.path)})`
    const shown = markdown.descriptions >= level && hasText(f.description)
    const assets = shown ? [] : f.media
    blocks.push({ level, parts: [
      [heading],
      ...assets.length ? [assets.map((item, i) => media(item, name) + (i < assets.length - 1 ? '<br>' : ''))] : [],
      ...shown ? [descriptionLines(f.description, name)] : [],
    ] })
    for (const line of featureBullets(f)) bullet(line, 3)
  }

  if (layers.length && markdown.showLayers !== 'none') {
    const groups = Object.keys(LAYER_GROUPS) as (keyof typeof LAYER_GROUPS)[]
    const sentence = [
      'This Gherkin Spec addresses application functionality in the following layers',
      `of ${groups.map(g => `${g} (${LAYER_GROUPS[g]})`).join(' and ')}:`,
    ]
    const layerLine = (l:SpecLayer) => `  * \`${l.name}\`${l.description ? `: ${markdownText(l.description)}` : ''}`
    const list = groups.flatMap(group => {
      const mine = layers.filter(l => l.group === group)
      return mine.length ? [`* ${group[0].toUpperCase()}${group.slice(1)}`, ...mine.map(layerLine)] : []
    })
    blocks.push({ level: 1, parts: [['## Layers'], ...markdown.showLayers === 'full' ? [sentence] : [], list] })
  }
  for (const subject of spec.subjects) {
    if (subject.feature) feature(1, subject.feature, subject.name)
    else blocks.push({ level: 1, parts: [[`## ${markdownText(subject.name)}`]] })
    for (const subheading of subject.subheadings) feature(2, subheading, subheading.subheading)
  }

  // A blank line goes before every block down to the `before` level, and after every one down to
  // `after`: 3 puts one before rules but not between a rule and its first scenario. One always goes
  // after a list item's description.
  const before = [0, 1, 2, 3, 3, 4][markdown.spacing], after = [0, 1, 2, 2, 3, 4][markdown.spacing]
  return blocks.map((block, i) => {
    const text = block.parts.map(part => part.join('\n')).join(block.level <= after ? '\n\n' : '\n')
    const blank = i > 0 && (block.level <= before || blocks[i - 1].level <= after || !!blocks[i - 1].described)
    return (blank ? '\n' : '') + text
  }).join('\n')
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
  const index = renderIndex(spec, path)
  const block = [startMarker(today), '', ...index ? [index, ''] : [], END_MARKER].join('\n')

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
