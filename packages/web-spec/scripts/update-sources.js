// Refreshes coverage/sources/ from the published data. Needs a network connection, unlike everything else here.
// Downloads are unpacked to a temporary folder. Only aria-query runs, because it has no plain data files.
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { root } from './lib.js'

const temp = mkdtempSync(join(tmpdir(), 'web-spec-sources-'))
const out = join(root, 'coverage', 'sources')

function unpack(name) {
  const dir = mkdtempSync(join(temp, 'pkg-'))
  execFileSync('npm', ['pack', name, '--silent', '--ignore-scripts'], { cwd: dir, stdio: 'ignore' })
  const tarball = readdirSync(dir).find((f) => f.endsWith('.tgz'))
  execFileSync('tar', ['xzf', tarball, '--no-same-owner'], { cwd: dir })
  const path = join(dir, 'package')
  const { version } = JSON.parse(readFileSync(join(path, 'package.json'), 'utf8'))
  return { path, source: `${name}@${version}` }
}

function write(file, source, rule, items) {
  const body = { source, rule, items: [...new Set(items)].sort((a, b) => a.localeCompare(b)) }
  writeFileSync(join(out, file), `${JSON.stringify(body, null, 2)}\n`)
  console.log(`${file}: ${body.items.length} from ${source}`)
}

try {
  mkdirSync(out, { recursive: true })

  const aria = unpack('aria-query')
  // aria-query's own dependency is only used at runtime by a helper we don't call, but it must resolve.
  execFileSync('npm', ['install', '--silent', '--ignore-scripts', '--omit=dev', '--no-package-lock'], { cwd: aria.path, stdio: 'ignore' })
  const query = createRequire(join(aria.path, 'package.json'))(aria.path)
  write('aria-roles.json', aria.source,
    'Every role except abstract roles, which authors are not meant to use, and the doc- and graphics- modules.',
    [...query.roles.keys()].filter((k) => !query.roles.get(k).abstract && !/^(doc|graphics)-/.test(k)))
  write('aria-attributes.json', aria.source, 'Every ARIA state and property.', [...query.aria.keys()])

  const events = unpack('@webref/events')
  const UI = /^(Window|Document|Element|HTML\w*Element|GlobalEventHandlers|WindowEventHandlers|DocumentAndElementEventHandlers|Node|EventTarget|ShadowRoot|VisualViewport|ScreenOrientation|MediaQueryList|TextTrack\w*)$/
  write('dom-events.json', events.source,
    'Events that a window, document or element can receive. Others, such as Bluetooth and service workers, can never happen in a page\'s UI.',
    JSON.parse(readFileSync(join(events.path, 'events.json'), 'utf8'))
      .filter((e) => (e.targets ?? []).some((t) => UI.test(t.target)))
      .map((e) => e.type))

  const elements = unpack('@webref/elements')
  write('html-elements.json', elements.source, 'Every HTML element that is not obsolete.',
    JSON.parse(readFileSync(join(elements.path, 'html.json'), 'utf8')).elements.filter((e) => !e.obsolete).map((e) => e.name))

  const response = await fetch('https://api.github.com/repos/w3c/aria-practices/contents/content/patterns')
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`)
  write('apg-patterns.json', `w3c/aria-practices, ${new Date().toISOString().slice(0, 10)}`,
    'Every pattern in the WAI-ARIA Authoring Practices.',
    (await response.json()).filter((f) => f.type === 'dir').map((f) => f.name))
} finally {
  rmSync(temp, { recursive: true, force: true })
}
