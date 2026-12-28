// Reads a GherkinSpec, from its _gherkinspec.yml: its subjects, each with its own feature and its
// subheadings, and each feature's rules and scenarios, with what's wrong with it.
import { spawnSync } from 'node:child_process'
import { readFileSync, existsSync, realpathSync } from 'node:fs'
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import * as Gherkin from '@cucumber/gherkin'
import * as Messages from '@cucumber/messages'
import type { Background, Feature, Scenario, Step } from '@cucumber/messages'
import { glob } from 'tinyglobby'
import { parseSpecConfig, type SpecConfig, type SpecIssue } from './config.js'

/**
 * An image, file or link named in a description, in the order it was written. Images and files are
 * local files, unless they're URLs; links are always URLs.
 */
export type SpecMedia = {
  type:'image'|'file'|'link'
  /** Its text, if it was written in Markdown. */
  text?:string
  /** A path from the feature file, or a URL. A link with no protocol gets `//`: `//example.com`. */
  uri:string
  /** A local file's absolute path. */
  path?:string
}

/**
 * A description, as it was written, without its indentation: its lines of text, and in their places,
 * its images, files and links, a list for each `Image:` line or `Images:` with lines under it.
 */
export type SpecDescription = (string | SpecMedia[])[]

/** Whether a description has text, not only images, files and links. */
export const hasText = (description:SpecDescription) => description.some(part => typeof part === 'string' && part.trim())

/** A step, with its doc string or data table. */
export type SpecStep = {
  /** As it was written, without its spaces: "Given", "And", "*". */
  keyword:string
  text:string
  /** Its doc string, with its delimiter: """ or ```. */
  docString?:{ delimiter:string, mediaType?:string, content:string }
  dataTable?:string[][]
}

/** A Background: its steps run before each scenario of its feature or rule. */
export type SpecBackground = {
  /** As it was written: "Background". */
  keyword:string
  name:string
  description:SpecDescription
  steps:SpecStep[]
}

/** A Scenario Outline's Examples table. */
export type SpecExamples = {
  /** As it was written: "Examples", "Scenarios". */
  keyword:string
  name:string
  description:SpecDescription
  /** Its columns, in order. */
  header:string[]
  examples:Record<string, string>[]
}

/** A scenario, or a Scenario Outline. */
export type SpecScenario = {
  /** As it was written: "Scenario", "Example", "Scenario Outline". */
  keyword:string
  name:string
  /** Its line in its feature file. */
  line:number
  /** Whether it's a Scenario Outline: it has Examples. */
  outline:boolean
  /** An Outline's examples, from all its Examples tables: `{ n: '1' }`. */
  examples:Record<string, string>[]
  /** An Outline's Examples tables. */
  examplesTables:SpecExamples[]
  description:SpecDescription
  /** Its tags, and those of its rule, its feature, and an Outline's Examples. */
  tags:string[]
  /** Its layers, as tags: `@api`. Tagged on it, its rule, its feature, or an Outline's Examples. */
  layers:string[]
  /** The images, files and links in its description, and its Examples tables'. */
  media:SpecMedia[]
  /** Its steps; an Outline's have their parameters: "I write <n> posts". */
  steps:SpecStep[]
}

export type SpecRule = {
  /** As it was written: "Rule". */
  keyword:string
  name:string
  line:number
  description:SpecDescription
  media:SpecMedia[]
  background?:SpecBackground
  scenarios:SpecScenario[]
}

export type SpecFeature = {
  /** "Lifecycle", for "Accounts: Lifecycle"; '' for a subject's own feature, "Accounts". */
  subheading:string
  /** Its file's absolute path. */
  path:string
  feature:Feature
  description:SpecDescription
  media:SpecMedia[]
  background?:SpecBackground
  /** Its scenarios outside of rules. */
  scenarios:SpecScenario[]
  rules:SpecRule[]
}

export type SpecSubject = {
  /** As its first feature spells it. */
  name:string
  /** Whether the spec's file lists it. */
  declared:boolean
  /** Its own feature, named just for it. */
  feature?:SpecFeature
  /** Its features named "Subject: Subheading", in the order of their files. */
  subheadings:SpecFeature[]
}

export type Spec = {
  /** The absolute path of the spec's directory, which its paths are from. */
  dir:string
  config:SpecConfig
  /** The subjects that have features: the spec's file's, in its order, then the others. */
  subjects:SpecSubject[]
  /** What's wrong with the spec. */
  errors:SpecIssue[]
  /** What should be fixed, but doesn't stop the spec from being indexed. */
  warnings:SpecIssue[]
}

/** Paths in natural order ("2" before "10"), with "Posts" before "posts". */
const byPath = new Intl.Collator('en', { numeric: true, caseFirst: 'upper' }).compare

/**
 * A description, with its images, files and links: lines like `Image: shot.png` or
 * `Links: [ADR 29](adr.md)`, or a line like `Images:` with one on each of the more indented lines
 * under it. Each is a path or URL, or a Markdown image or link.
 */
export function parseDescription(description:string):SpecDescription {
  const lines = description.replace(/^\s*\n|\s+$/g, '').split('\n')
  const indent = Math.min(...lines.filter(line => line.trim()).map(line => line.search(/\S/)))
  const parts:SpecDescription = []
  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(/^(\s*)(images?|files?|links?):\s*(.*)$/i)
    if (!match) {
      parts.push(lines[i].slice(indent).trimEnd())
      continue
    }
    const type = match[2].toLowerCase().replace(/s$/, '') as SpecMedia['type']
    const values = match[3].trim() ? [match[3].trim()] : []
    while (i + 1 < lines.length && lines[i + 1].trim() && lines[i + 1].search(/\S/) > match[1].length) {
      values.push(lines[++i].trim())
    }
    parts.push(values.map(value => {
      const markdown = value.match(/^!?\[([^\]]*)\]\((.+)\)$/)
      let uri = markdown ? markdown[2].trim() : value
      if (type === 'link' && !/^([a-z][a-z0-9+.-]*:|\/|#)/i.test(uri)) uri = `//${uri}`
      return markdown ? { type, text: markdown[1], uri } : { type, uri }
    }))
  }
  return description.trim() ? parts : []
}

/** The images, files and links in a description, in order. */
export const descriptionMedia = (description:string) => parseDescription(description).filter(part => typeof part !== 'string').flat()

/** Whether a URI is a local file's path: not a URL, a path from the site's root, or a place in the page. */
export const isLocalUri = (uri:string) => !!uri && !/^([a-z][a-z0-9+.-]*:|\/|#|\?)/i.test(uri)

/**
 * Markdown's lines, with the URIs of its images and links replaced: `![x](a.png)`, `[x](b.md "title")`
 * and `[x]: c.md`, but not those in code. `replace` gives the new URI, or undefined to keep it.
 */
export function replaceMarkdownUris(lines:string[], replace:(uri:string) => string|undefined):string[] {
  let fence:string|undefined
  const swap = (uri:string) => {
    const next = replace(uri.replace(/^<(.*)>$/, '$1'))
    return next === undefined ? uri : uri.startsWith('<') ? `<${next}>` : next
  }
  return lines.map(line => {
    const marker = line.match(/^\s*(`{3,}|~{3,})/)?.[1][0]
    if (marker && (!fence || marker === fence)) fence = fence ? undefined : marker
    if (marker || fence) return line
    const definition = line.match(/^(\s{0,3}\[[^\]]+\]:\s*)(<[^>]*>|\S+)(.*)$/)
    if (definition) return definition[1] + swap(definition[2]) + definition[3]
    return line.split(/(`[^`]*`)/).map((part, i) => i % 2 ? part
      : part.replace(/(!?\[(?:[^\]\\]|\\.)*\]\()(<[^>]*>|[^\s)]+)/g, (_, start:string, uri:string) => start + swap(uri))).join('')
  })
}

/**
 * Where a spec's linked files must be: the git repository it's in, or else its own directory. `dir`
 * is as it's reached from the spec's directory, and `real` is where it really is.
 */
export type SpecProject = { dir:string, real:string, git:boolean }

export function projectOf(specDir:string):SpecProject {
  for (let at = resolve(specDir); ; at = dirname(at)) {
    if (existsSync(join(at, '.git'))) return { dir: at, real: realpathSync(at), git: true }
    if (dirname(at) === at) return { dir: resolve(specDir), real: existsSync(specDir) ? realpathSync(specDir) : resolve(specDir), git: false }
  }
}

/**
 * Why each of these local files can't be linked, if it can't: it's outside the project, after
 * following symbolic links; or it's a secret (a `.env` file, a key, or in `.git`); or git ignores it.
 * A path outside the project isn't looked at at all, and files that don't exist are left out. Asking
 * git which files it ignores can fail, as without git: then that's the error, and nothing is checked.
 */
export function refusedFiles(files:string[], project:SpecProject):{ refused:Map<string, string>, error?:SpecIssue } {
  const refused = new Map<string, string>(), inside = new Map<string, string>()
  const escapes = (rel:string) => rel === '..' || rel.startsWith(`..${sep}`) || isAbsolute(rel)
  for (const file of new Set(files)) {
    if (escapes(relative(project.dir, file))) { refused.set(file, 'is outside the project'); continue }
    if (!existsSync(file)) continue
    const rel = relative(project.real, realpathSync(file))
    if (escapes(rel)) refused.set(file, 'is outside the project')
    else if (rel.split(sep).includes('.git') || /^\.env(\.|$)|\.(pem|key)$/i.test(basename(rel))) refused.set(file, 'is a secret file')
    else inside.set(file, rel.split(sep).join('/'))
  }
  if (!project.git || !inside.size) return { refused }
  const git = spawnSync('git', ['check-ignore', '--stdin', '-z'], { cwd: project.real, input: [...inside.values()].join('\0'), encoding: 'utf8' })
  if (git.error) return { refused, error: { type: 'Missing git', message: 'Missing git: install git, so gherkinspec can check which linked files git ignores' } }
  if (git.status !== 0 && git.status !== 1) return { refused, error: { type: 'Git failed', message: `Git failed: git check-ignore: ${git.stderr.trim()}` } }
  const ignored = new Set(git.stdout.split('\0'))
  for (const [file, rel] of inside) if (ignored.has(rel)) refused.set(file, 'is ignored by git')
  return { refused }
}

/** Reads a spec from its _gherkinspec.yml, or from `text`, as if it were that file. Throws a SpecConfigError if it's wrong. */
export async function parseSpec(file:string, text = readFileSync(file, 'utf8')):Promise<Spec> {
  const dir = dirname(resolve(file))
  const config = parseSpecConfig(text, basename(file))
  const errors:SpecIssue[] = []
  const warnings:SpecIssue[] = []
  const where = (path:string, line?:number) => relative(dir, path).split(sep).join('/') + (line ? `:${line}` : '')

  // Every local file the descriptions link, checked once they've all been read.
  const linked:{ path:string, uri:string, at:string }[] = []
  /**
   * A description, with its images' and files' paths found. The images and links in its text's
   * Markdown are linked files too.
   */
  const describe = (description:string, featurePath:string, line:number) => {
    const parts = parseDescription(description)
    replaceMarkdownUris(parts.filter((part):part is string => typeof part === 'string'), uri => {
      try { if (isLocalUri(uri)) linked.push({ path: resolve(dirname(featurePath), decodeURI(uri.replace(/[?#].*$/, ''))), uri, at: where(featurePath, line) }) }
      catch {}
      return undefined
    })
    return parts.map(part => typeof part === 'string' ? part : part.map(item => withPath(item, featurePath, line)))
  }
  const mediaOf = (description:SpecDescription) => description.filter(part => typeof part !== 'string').flat()
  const withPath = (item:SpecMedia, featurePath:string, line:number) => {
    // Links, URLs and places within the page aren't files.
    if (item.type === 'link' || !isLocalUri(item.uri)) return item
    const path = resolve(dirname(featurePath), item.uri.replace(/[?#].*$/, ''))
    linked.push({ path, uri: item.uri, at: where(featurePath, line) })
    return { ...item, path }
  }

  const stepsOf = (steps:readonly Step[]):SpecStep[] => steps.map(step => ({
    keyword: step.keyword.trim(),
    text: step.text,
    ...step.docString ? { docString: { delimiter: step.docString.delimiter, ...step.docString.mediaType ? { mediaType: step.docString.mediaType } : {}, content: step.docString.content } } : {},
    ...step.dataTable ? { dataTable: step.dataTable.rows.map(row => row.cells.map(cell => cell.value)) } : {},
  }))
  const backgroundOf = (children:readonly { background?:Background }[], featurePath:string):SpecBackground|undefined => {
    const background = children.find(c => c.background)?.background
    return background && {
      keyword: background.keyword,
      name: background.name,
      description: describe(background.description, featurePath, background.location.line),
      steps: stepsOf(background.steps),
    }
  }

  const scenariosOf = (scenarios:Scenario[], tags:string[], featurePath:string):SpecScenario[] => scenarios.map(scenario => {
    const scenarioTags = [...tags, ...scenario.tags.map(t => t.name), ...scenario.examples.flatMap(e => e.tags.map(t => t.name))]
    const layers = config.layers.map(l => l.name).filter(name => scenarioTags.some(tag => tag.toLowerCase() === name.toLowerCase()))
    if (config.layers.length && !layers.length) {
      errors.push({ type: 'Missing layer', message: `${where(featurePath, scenario.location.line)}: Missing layer in Scenario "${scenario.name}": tag it with one of ${config.layers.map(l => l.name).join(', ')}` })
    }
    const examplesTables = scenario.examples.map(table => ({
      keyword: table.keyword,
      name: table.name,
      description: describe(table.description, featurePath, table.location.line),
      header: table.tableHeader?.cells.map(cell => cell.value) ?? [],
      examples: table.tableBody.map(row => Object.fromEntries(row.cells.map((cell, i) => [table.tableHeader?.cells[i]?.value ?? '', cell.value]))),
    }))
    const description = describe(scenario.description, featurePath, scenario.location.line)
    return {
      keyword: scenario.keyword, name: scenario.name, line: scenario.location.line, outline: scenario.examples.length > 0,
      examples: examplesTables.flatMap(t => t.examples), examplesTables, tags: scenarioTags, layers,
      description, media: [...mediaOf(description), ...examplesTables.flatMap(t => mediaOf(t.description))],
      steps: stepsOf(scenario.steps),
    }
  })

  const paths = (await glob(config.features, { cwd: dir, ignore: ['**/node_modules/**'], absolute: true })).sort(byPath)
  const subjects:SpecSubject[] = []
  for (const path of paths) {
    let feature:Feature|undefined
    try {
      // A new parser and matcher each time: a reused Markdown matcher ignores later files' Feature lines.
      const matcher = path.endsWith('.md') ? new Gherkin.GherkinInMarkdownTokenMatcher() : new Gherkin.GherkinClassicTokenMatcher()
      feature = new Gherkin.Parser(new Gherkin.AstBuilder(Messages.IdGenerator.uuid()), matcher).parse(readFileSync(path, 'utf8')).feature
    }
    catch (e:any) {
      errors.push({ type: 'Invalid feature', message: `${where(path)}: Invalid feature: ${e.message}` })
      continue
    }
    if (!feature) continue

    const [name, ...subheading] = feature.name.split(':')
    const description = describe(feature.description, path, feature.location.line)
    const specFeature:SpecFeature = {
      subheading: subheading.join(':').trim(),
      path,
      feature,
      description,
      media: mediaOf(description),
      background: backgroundOf(feature.children, path),
      scenarios: scenariosOf(feature.children.filter(c => c.scenario).map(c => c.scenario!), feature.tags.map(t => t.name), path),
      rules: feature.children.filter(c => c.rule).map(({ rule }) => {
        const description = describe(rule!.description, path, rule!.location.line)
        return {
          keyword: rule!.keyword,
          name: rule!.name,
          line: rule!.location.line,
          description,
          media: mediaOf(description),
          background: backgroundOf(rule!.children, path),
          scenarios: scenariosOf(rule!.children.filter(c => c.scenario).map(c => c.scenario!), [...feature!.tags, ...rule!.tags].map(t => t.name), path),
        }
      }),
    }
    const same = (s:SpecSubject) => s.name.toLowerCase() === name.trim().toLowerCase()
    let subject = subjects.find(same)
    if (!specFeature.subheading && subject?.feature) {
      warnings.push({ type: 'Duplicate subject', message: `${where(path)}: Duplicate subject: "${name.trim()}" also has ${where(subject.feature.path)}` })
      subject = undefined
    }
    if (!subject) {
      const declared = config.subjects.some(s => s.toLowerCase() === name.trim().toLowerCase())
      if (!declared && !subjects.some(same)) {
        warnings.push({ type: 'Undeclared subject', message: `${where(path)}: Undeclared subject: add "${name.trim()}" to subjects: in ${basename(file)}` })
      }
      subjects.push(subject = { name: name.trim(), declared, subheadings: [] })
    }
    if (specFeature.subheading) subject.subheadings.push(specFeature)
    else subject.feature = specFeature
  }

  // The spec's file's subjects in its order, then the others, in the order of their files.
  const order = (s:SpecSubject) => {
    const i = config.subjects.findIndex(d => d.toLowerCase() === s.name.toLowerCase())
    return i < 0 ? config.subjects.length : i
  }
  subjects.sort((a, b) => order(a) - order(b))

  // Linked files must be in the project, and not secret; and they must exist.
  const { refused, error } = refusedFiles(linked.map(l => l.path), projectOf(dir))
  if (error) errors.push(error)
  for (const { path, uri, at } of linked) {
    if (refused.has(path)) errors.push({ type: 'Not allowed', message: `${at}: Not allowed: ${uri} ${refused.get(path)}` })
    else if (!existsSync(path)) errors.push({ type: 'Missing file', message: `${at}: Missing file: ${uri}` })
  }

  return { dir, config, subjects, errors, warnings }
}
