// `gherkinspec guide` keeps the guide to writing the spec up to date: its copy, SPEC_GUIDE.md beside the
// spec's file, and a section linking it in AGENTS.md, CLAUDE.md and CONTRIBUTING.md. It says whether each
// is up to date, and asks before changing any that isn't. `gherkinspec init` writes them too.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import * as clack from '@clack/prompts'
import { parseSpecConfig } from './config.js'
import { GHERKINSPEC_VERSION } from './write.js'

export const GUIDE_FILE = 'SPEC_GUIDE.md'
/** The markers around the section linking the guide. */
const SECTION_START = '<!-- GherkinSpec guide -->', SECTION_END = '<!-- /GherkinSpec guide -->'
/** The guide's first line: the gherkinspec it's from, and its text's hash then, to tell if it's been changed. */
const MARK = /^<!-- SPEC_GUIDE\.md from gherkinspec v(\S+) #(\w+) -->\n/

/**
 * Each of the guide's files, and how it stands: missing (a section isn't there), current, older (from an
 * older gherkinspec, or a section that's out of date), or changed (a guide changed here).
 */
export type GuideFile = { path:string, state:'missing'|'current'|'older'|'changed', text:string }

const hash = (text:string) => createHash('sha256').update(text).digest('hex').slice(0, 8)
const posix = (from:string, to:string) => relative(from, to).split(sep).join('/') || '.'

/**
 * A file in gherkinspec's templates folder, filled in from `values` as in Mustache: {{key}} is a value,
 * {{#key}}…{{/key}} is shown for each of a list's items (with their keys), or once if the value is set, and
 * {{^key}}…{{/key}} only if it isn't. A section's tags on their own lines take no line. It ends with a newline,
 * unless it's empty.
 */
export function template(name:string, values:Record<string, unknown>) {
  const text = fill(readFileSync(new URL(`../templates/${name}`, import.meta.url), 'utf8'), values).trimEnd()
  return text && `${text}\n`
}
function fill(text:string, values:Record<string, unknown>):string {
  return text
    .replace(/^[ \t]*(\{\{[#^/]\w+\}\})[ \t]*\n/gm, '$1')
    .replace(/\{\{([#^])(\w+)\}\}([\s\S]*?)\{\{\/\2\}\}/g, (_, kind, key, inner) => {
      const value = values[key], items = Array.isArray(value) ? value : value ? [value] : []
      if (kind === '^') return items.length ? '' : fill(inner, values)
      return items.map(item => fill(inner, { ...values, ...typeof item === 'object' ? item : {} })).join('')
    })
    .replace(/\{\{(\w+)\}\}/g, (_, key) => String(values[key] ?? ''))
}

/** The guide gherkinspec ships, which is its own spec's guide, with its first line. */
function shipped() {
  const body = readFileSync(new URL('../spec/SPEC_GUIDE.md', import.meta.url), 'utf8')
  return `<!-- SPEC_GUIDE.md from gherkinspec v${GHERKINSPEC_VERSION} #${hash(body)} -->\n${body}`
}

/**
 * The guide's files for a spec in `dir`, whose index is in `readme`, as they are in `cwd` and as they'd be
 * written: the guide, and the sections in AGENTS.md and CLAUDE.md (or else a new AGENTS.md; for a CLAUDE.md
 * that imports AGENTS.md, only AGENTS.md), and CONTRIBUTING.md, where there is one. Each section is
 * templates/guide-section.md, with its dir, readme and guide as paths from its file.
 */
export function guideFiles(cwd:string, dir:string, readme:string):GuideFile[] {
  const read = (path:string) => existsSync(path) ? readFileSync(path, 'utf8') : undefined
  const guide = join(dir, GUIDE_FILE), text = shipped()
  const now = read(guide)
  const [, , marked] = now?.match(MARK) ?? []
  const files:GuideFile[] = [{
    path: guide, text,
    state: now === undefined ? 'missing'
      : now.replace(MARK, '') === text.replace(MARK, '') ? 'current'
      : marked && marked === hash(now.replace(MARK, '')) ? 'older'
      : 'changed',
  }]

  const agents = join(cwd, 'AGENTS.md'), claude = join(cwd, 'CLAUDE.md'), contributing = join(cwd, 'CONTRIBUTING.md')
  const claudeText = read(claude)
  const imports = claudeText !== undefined && /@AGENTS\.md\b/.test(claudeText)
  const sections = [
    ...existsSync(agents) || claudeText === undefined || imports ? [agents] : [],
    ...claudeText !== undefined && !imports ? [claude] : [],
    ...existsSync(contributing) ? [contributing] : [],
  ]
  for (const path of sections) {
    const from = dirname(path)
    const section = `${SECTION_START}\n${template('guide-section.md', { dir: posix(from, dir), readme: posix(from, readme), guide: posix(from, guide) })}${SECTION_END}`
    const now = read(path) ?? ''
    const start = now.indexOf(SECTION_START), end = now.indexOf(SECTION_END, start)
    files.push(start >= 0 && end >= 0
      ? { path, text: now.slice(0, start) + section + now.slice(end + SECTION_END.length), state: now.slice(start, end + SECTION_END.length) === section ? 'current' : 'older' }
      : { path, text: `${now}${now ? (now.endsWith('\n') ? '\n' : '\n\n') : ''}${section}\n`, state: 'missing' })
  }
  return files
}

/** Writes the guide's files that are missing or older; a guide changed here is kept. */
export function writeGuideFiles(files:GuideFile[]) {
  for (const file of files) if (file.state === 'missing' || file.state === 'older') writeFileSync(file.path, file.text)
}

/**
 * Checks the guide's files for the spec in `file`, from `cwd`, saying how each stands, and asks before
 * writing any that isn't up to date: yes takes each question's default, and check writes nothing. Returns
 * whether they're up to date, for check: a guide changed here, or a section not added, is.
 */
export async function guide(cwd:string, file:string, opts:{ check?:boolean, yes?:boolean } = {}, input:NodeJS.ReadableStream = process.stdin, output:NodeJS.WritableStream = process.stdout) {
  const io = { input: input as any, output: output as any }
  const dir = dirname(file)
  const config = parseSpecConfig(readFileSync(file, 'utf8'), posix(cwd, file))
  const files = guideFiles(cwd, dir, resolve(dir, config.readme))
  const ended = new Promise<void>(done => input.once('end', done))
  const confirm = async (question:string, fallback:boolean) => {
    if (opts.yes) return fallback
    const unanswered = ended.then(() => { output.write('\x1b[?25h'); throw new Error(`No answer to "${question}": run gherkinspec guide --yes to take the defaults`) })
    unanswered.catch(() => {})
    const value = await Promise.race([clack.confirm({ message: question, initialValue: fallback, ...io }), unanswered])
    if (clack.isCancel(value)) throw new Error('Canceled: nothing more was written.')
    return value
  }

  for (const { path, state } of files) {
    const name = posix(cwd, path), isGuide = path.endsWith(GUIDE_FILE)
    clack.log.message(
      state === 'current' ? `${name} is up to date`
      : state === 'changed' ? `${name} has been changed here`
      : isGuide ? state === 'missing' ? `${name} isn't written yet` : `${name} is from an older gherkinspec`
      : state === 'missing' ? `${name} has no section about the spec` : `${name}'s section about the spec is out of date`,
      io)
  }
  if (opts.check) return files.every(f => f.state === 'current' || f.state === 'changed' || (f.state === 'missing' && !f.path.endsWith(GUIDE_FILE)))

  for (const file of files) {
    const name = posix(cwd, file.path), isGuide = file.path.endsWith(GUIDE_FILE)
    const write = file.state === 'current' ? false
      : file.state === 'changed' ? await confirm(`Replace ${name} with gherkinspec's guide?`, false)
      : isGuide ? await confirm(`${file.state === 'missing' ? 'Write' : 'Update'} ${name}?`, true)
      : await confirm(`${file.state === 'missing' ? 'Add a section about the spec to' : 'Update the section about the spec in'} ${name}?`, true)
    if (!write) continue
    writeFileSync(file.path, file.text)
    clack.log.success(`Wrote ${name}`, io)
  }
  return true
}
