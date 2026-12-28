// Writes a GherkinSpec as one web page: a Sidebar, and for the feature, rule or scenario the address
// points to, its Feature, Background and Scenario regions. It works without JavaScript; the script
// fills a Scenario Outline's chosen example into its steps.
import { copyFileSync, readFileSync, readdirSync, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, relative, resolve, sep } from 'node:path'
import MarkdownIt from 'markdown-it'
import { LAYER_GROUPS, type SpecIssue } from './config.js'
import { isLocalUri, parseSpec, projectOf, refusedFiles, type Spec, type SpecBackground, type SpecDescription, type SpecFeature, type SpecMedia, type SpecScenario, type SpecStep } from './parse.js'
import { STYLE } from './html-style.js'

/** Text as HTML, so it shows as it was written. */
export const escapeHtml = (text:string) => text.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)

// Descriptions are Markdown; HTML written in them shows as text.
const md = new MarkdownIt({ html: false, linkify: true })
// The README is the app's own, written for GitHub, which shows HTML in it.
const readmeMd = new MarkdownIt({ html: true, linkify: true })

/**
 * Fills an Outline's chosen example into its steps; without it, they show their parameters. Adds the
 * divider that resizes the Sidebar, which remembers its width.
 */
// The App bar's icons, above their buttons' names on small screens, and the Full screen button's.
const svg = (d:string) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`
const icon = {
  index: svg('M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01'),
  manual: svg('M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5'),
  settings: svg('M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6'),
  fullScreen: svg('M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3'),
  close: svg('M8 3v3a2 2 0 0 1-2 2H3M21 8h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3M16 21v-3a2 2 0 0 1 2-2h3'),
  repository: svg('M6 3v12M21 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0M18 9a9 9 0 0 1-9 9'),
  github: '<svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>',
}

/**
 * The project's repository, from the nearest package.json in the project that names one: its web address
 * (for a package in a folder of a GitHub repository, that folder's), its name, and whether it's on GitHub.
 */
function repository(dir:string) {
  const top = projectOf(dir).dir
  for (let at = dir; ; at = dirname(at)) {
    let repo:any
    try { repo = JSON.parse(readFileSync(join(at, 'package.json'), 'utf8')).repository } catch {}
    const given = typeof repo === 'string' ? repo : repo?.url
    if (typeof given === 'string') {
      const short = given.match(/^(?:(github|gitlab|bitbucket):)?([\w.-]+\/[\w.-]+)$/)
      let url = short ? `https://${short[1] ?? 'github'}.${short[1] === 'bitbucket' ? 'org' : 'com'}/${short[2]}`
        : given.replace(/^git\+/, '').replace(/^git@([^:]+):/, 'https://$1/').replace(/^(?:git|ssh):\/\/(?:git@)?/, 'https://').replace(/\.git$|\/$/g, '')
      if (!/^https?:\/\//.test(url)) return
      const host = new URL(url).hostname, github = host === 'github.com'
      if (github && typeof repo?.directory === 'string') url += `/tree/HEAD/${repo.directory}`
      return { url, github, name: github ? 'GitHub' : host === 'gitlab.com' ? 'GitLab' : 'Repository' }
    }
    if (at === top || dirname(at) === at) return
  }
}

const SCRIPT = `
// While a group is highlighted, its layers' highlights are turned off.
document.querySelectorAll('.settings .chips[data-group]').forEach(row => {
  const group = row.querySelector('input'), layers = [...row.querySelectorAll('.in-group input')]
  const update = () => layers.forEach(input => { input.disabled = group.checked })
  group.addEventListener('change', update)
  update()
})
// A banner's long descriptions scroll in their boxes; with this, a button shows all of one.
document.querySelectorAll('.subject .banner .description').forEach(text => {
  if (text.scrollHeight <= text.clientHeight + 1) return
  const button = document.createElement('button')
  Object.assign(button, { type: 'button', className: 'more', textContent: 'More' })
  button.setAttribute('aria-expanded', 'false')
  button.addEventListener('click', () => {
    const expanded = text.classList.toggle('expanded')
    button.textContent = expanded ? 'Less' : 'More'
    button.setAttribute('aria-expanded', String(expanded))
  })
  text.after(button)
})
// The banners' heights: a subject's, and each subheading's, which sticks below it. What sticks in a subject or
// subheading sticks below all of its banners, and links scroll there.
// Where they don't stick, what sticks goes below the App bar, where it's at the top of the screen.
const measure = () => {
  const height = banner => banner?.offsetParent && getComputedStyle(banner).position === 'sticky' ? banner.offsetHeight : 0
  const bar = document.querySelector('nav[aria-label="App bar"]').getBoundingClientRect()
  const floor = bar.top < innerHeight / 2 ? Math.ceil(bar.bottom) : 0
  for (const subject of document.querySelectorAll('.subject')) {
    const above = Math.max(height(subject.querySelector(':scope > .banner')), floor)
    subject.style.setProperty('--subject-banner', above + 'px')
    subject.style.setProperty('--banner', above + 'px')
    for (const subheading of subject.querySelectorAll(':scope > .subheading')) subheading.style.setProperty('--banner', above + height(subheading.querySelector(':scope > .banner')) + 'px')
  }
}
const observer = new ResizeObserver(measure)
document.querySelectorAll('.banner').forEach(b => observer.observe(b))
addEventListener('hashchange', measure)
addEventListener('resize', measure)
measure()
// Each rule's Background is open: a pane beside its scenarios in a wide page, or a short panel that
// sticks above them in a narrow one; it names the scenario at reading height, which is marked.
// Without this, it's collapsed in its rule.
const root = document.documentElement
root.classList.add('js')
const panels = document.querySelectorAll('.rule > section.background')
const panelHeight = new ResizeObserver(entries => {
  for (const { target } of entries) target.parentElement.style.setProperty('--panel', target.offsetHeight + 'px')
})
// A rule's line can wrap, on small screens; what sticks below it goes below all of it.
const ruleLineHeight = new ResizeObserver(entries => {
  for (const { target } of entries) if (target.offsetHeight) target.parentElement.style.setProperty('--rule-line', target.offsetHeight + 'px')
})
document.querySelectorAll('.rule > .rule-line').forEach(line => ruleLineHeight.observe(line))
// The Settings choose where the Backgrounds show: in a pane beside the scenarios, where the page is wide
// enough, or above them, collapsed or expanded at first. Automatic puts them beside where they fit, and
// collapsed elsewhere; Sidebar is for larger screens only, and where a page is too narrow, it's collapsed.
const backgrounds = document.getElementById('backgrounds')
const sidebarChoice = backgrounds.querySelector('[value="sidebar"]')
const small = matchMedia('(max-width: 64rem)')
const page = document.querySelector('main')
const wide = () => page.clientWidth >= 48 * 16 && !root.classList.contains('inline-background')
let placement
const placed = () => {
  sidebarChoice.disabled = small.matches
  if (sidebarChoice.disabled && sidebarChoice.selected) backgrounds.value = ''
  root.classList.toggle('inline-background', ['collapsed', 'expanded'].includes(backgrounds.value))
  const now = wide() ? 'sidebar' : backgrounds.value === 'expanded' ? 'expanded' : 'collapsed'
  if (now === placement) return
  placement = now
  panels.forEach(panel => {
    const details = panel.querySelector('details'), summary = details.querySelector('summary')
    details.open = now !== 'collapsed'
    if (now === 'sidebar') summary.tabIndex = -1
    else summary.removeAttribute('tabindex')
  })
}
new ResizeObserver(() => { placed(); requestAnimationFrame(stick) }).observe(page)
backgrounds.addEventListener('change', () => { placed(); requestAnimationFrame(stick) })
small.addEventListener('change', placed)
const fullScreen = (panel, on) => {
  if (on) panel.querySelector('details').open = true
  panel.classList.toggle('full', on)
  const button = panel.querySelector('.fullscreen')
  button.setAttribute('aria-pressed', on)
  button.innerHTML = on ? '${icon.close}<span>Close</span>' : '${icon.fullScreen}<span>Full screen</span>'
}
panels.forEach(panel => {
  const details = panel.querySelector('details')
  details.addEventListener('toggle', () => { if (wide() && !details.open) details.open = true })
  const full = document.createElement('button')
  Object.assign(full, { type: 'button', className: 'fullscreen', innerHTML: '${icon.fullScreen}<span>Full screen</span>' })
  full.setAttribute('aria-pressed', 'false')
  full.addEventListener('click', () => {
    fullScreen(panel, !panel.classList.contains('full'))
  })
  panel.prepend(full)
  panelHeight.observe(panel)
})
addEventListener('keydown', e => {
  if (e.key === 'Escape') document.querySelectorAll('section.background.full .fullscreen').forEach(b => b.click())
})
// The divider between each rule's scenarios and its Background: dragging any of them moves them all.
const split = pct => {
  pct = Math.round(Math.max(25, Math.min(pct, 75)))
  document.documentElement.style.setProperty('--split', pct + '%')
  document.querySelectorAll('.rule > .split').forEach(d => d.setAttribute('aria-valuenow', pct))
  try { localStorage.setItem('gherkinspec-split', pct) } catch {}
}
document.querySelectorAll('.rule > :is(section.background, .no-background)').forEach(pane => {
  const rule = pane.parentElement, divider = document.createElement('div')
  Object.assign(divider, { className: 'split', tabIndex: 0, title: 'Drag to resize; double-click to reset' })
  divider.setAttribute('role', 'separator')
  divider.setAttribute('aria-orientation', 'vertical')
  divider.setAttribute('aria-label', 'Resize the Background')
  Object.entries({ 'aria-valuemin': 25, 'aria-valuemax': 75, 'aria-valuenow': 50 }).forEach(([k, v]) => divider.setAttribute(k, v))
  const at = x => { const box = rule.getBoundingClientRect(); return (x - box.left) / box.width * 100 }
  divider.addEventListener('pointerdown', e => { divider.setPointerCapture(e.pointerId); divider.classList.add('dragging'); e.preventDefault() })
  divider.addEventListener('pointermove', e => { if (divider.hasPointerCapture(e.pointerId)) split(at(e.clientX)) })
  divider.addEventListener('pointerup', e => { divider.releasePointerCapture(e.pointerId); divider.classList.remove('dragging') })
  divider.addEventListener('keydown', e => {
    const now = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--split')) || 50
    if (e.key === 'ArrowLeft') split(now - (e.shiftKey ? 10 : 2))
    else if (e.key === 'ArrowRight') split(now + (e.shiftKey ? 10 : 2))
    else return
    e.preventDefault()
  })
  divider.addEventListener('dblclick', () => split(50))
  pane.before(divider)
})
try { const saved = Number(localStorage.getItem('gherkinspec-split')); if (saved) split(saved) } catch {}
// Where the page is being read: the top scenario, or the front page, above them all. It's marked, and
// the Sidebar shows it.
let current, atFront = true
const scenarios = [...document.querySelectorAll('article.scenario')]
const sidebar = document.querySelector('nav[aria-label="Index"]')
const track = () => {
  const shown = scenarios.filter(a => a.offsetParent)
  if (!shown.length) return
  // The top scenario: the first whose bottom is below the lines that stick above it, where a link puts its top.
  const below = a => a.getBoundingClientRect().bottom > parseFloat(getComputedStyle(a).scrollMarginTop) + 8
  let low = 0, high = shown.length - 1
  while (low < high) { const mid = (low + high) >> 1; if (below(shown[mid])) high = mid; else low = mid + 1 }
  const front = shown[0].getBoundingClientRect().top > innerHeight / 3, pick = shown[low]
  if (pick === current && front === atFront) return
  atFront = front
  current?.classList.remove('current')
  current = pick
  pick.classList.add('current')
  const subject = pick.closest('.subject'), subheading = pick.closest('.subheading')
  document.querySelectorAll('.subject.current-subject').forEach(s => { if (s !== subject) s.classList.remove('current-subject') })
  subject?.classList.add('current-subject')
  document.querySelectorAll('.subheading.current-subheading').forEach(f => { if (f !== subheading) f.classList.remove('current-subheading') })
  subheading?.classList.add('current-subheading')
  follow(front ? null : entryOf(pick))
  stick()
}
// A scenario's entry in the Sidebar: an Outline's, for the example chosen, if each has its own; a
// scenario with its rule's name is in the rule's.
const linkTo = id => sidebar.querySelector('a[href="#' + CSS.escape(id) + '"]')
const entryOf = scenario => {
  const row = scenario.querySelector('tr[aria-selected="true"][data-entry]')
  return (row && linkTo(row.dataset.entry)) ?? linkTo(scenario.closest('.group').id) ?? linkTo(scenario.closest('.rule').id)
}
// The Sidebar marks the scenario being read, scrolling to it.
const follow = link => {
  sidebar.querySelectorAll('[aria-current]').forEach(a => a.removeAttribute('aria-current'))
  if (!link) return
  link.setAttribute('aria-current', 'location')
  if (!link.offsetParent || sidebar.scrollHeight <= sidebar.clientHeight) return
  const box = link.getBoundingClientRect(), nav = sidebar.getBoundingClientRect(), top = sidebar.querySelector('.nav-top').offsetHeight
  if (box.top < nav.top + top || box.bottom > nav.bottom) sidebar.scrollTop += box.top - nav.top - (nav.height + top) / 2
}
// The App bar, on small screens, shows one screen at a time: the Manual, the Index or the Settings. Its
// radios work without this; with it, the Index scrolls to the scenario being read.
const showManual = () => { document.getElementById('screen-manual').checked = true }
document.getElementById('screen-index').addEventListener('change', () => document.querySelector('nav [aria-current]')?.scrollIntoView({ block: 'center' }))
// Whether descriptions stick changes what sticks above the rules and scenarios.
document.getElementById('descriptions').addEventListener('change', () => { measure(); requestAnimationFrame(stick) })
// Beside its scenarios, a rule's Background shows once it's at the top of its column, where it
// sticks, so it seems to change from rule to rule rather than scroll; coming into view a little below
// there, as the first rule does, counts. It shows, too, while a scenario in its rule is being read.
// Beside the scenarios, the rule being read shows its Background, or that it has none, in a pane that
// stays in place on the screen, in the rule's column, until another rule is read. In another subject or
// subheading, it stays until that one's banner is at the top, the banner sliding under it, and then
// the next pane comes in under the banner.
const panes = [...document.querySelectorAll('.rule > :is(section.background, .no-background)')]
const bannerOf = pane => pane.parentElement.closest('.subheading, .subject')?.querySelector(':scope > .banner')
const arrived = banner => !banner || getComputedStyle(banner).position !== 'sticky'
  || banner.getBoundingClientRect().top <= parseFloat(getComputedStyle(banner).top) + 1
  || scrollY + innerHeight >= document.documentElement.scrollHeight - 1
const stick = () => {
  let reading = !atFront && current ? panes.find(pane => pane.parentElement.contains(current)) : undefined
  if (reading && !arrived(bannerOf(reading))) {
    const before = panes.slice(0, panes.indexOf(reading)).findLast(pane => bannerOf(pane) !== bannerOf(reading))
    if (before) reading = before
  }
  for (const pane of panes) {
    const rule = pane.parentElement, on = pane === reading
    pane.classList.toggle('showing', on)
    const divider = rule.querySelector(':scope > .split')
    if (!divider?.offsetParent) pane.style.clipPath = ''
    if (!on || !divider?.offsetParent) continue
    const from = divider.getBoundingClientRect().right, to = rule.getBoundingClientRect().right
    rule.style.setProperty('--pane-left', from + 'px')
    rule.style.setProperty('--pane-width', (to - from) + 'px')
    // It's never above its subject's or subheading's banner.
    const banner = bannerOf(pane)
    const cut = banner ? banner.getBoundingClientRect().bottom - pane.getBoundingClientRect().top : 0
    pane.style.clipPath = cut > 0 ? 'inset(' + Math.ceil(cut) + 'px 0 0 0)' : ''
  }
  panels.forEach(more)
}
// A Background's steps that don't fit scroll in it, and it shows there are more above or below.
const more = panel => {
  const details = panel.querySelector('details')
  details.classList.toggle('more-above', details.scrollTop > 1)
  details.classList.toggle('more-below', details.open && details.scrollTop + details.clientHeight < details.scrollHeight - 1)
}
panels.forEach(panel => {
  const details = panel.querySelector('details')
  details.addEventListener('scroll', () => more(panel), { passive: true })
  details.addEventListener('toggle', () => requestAnimationFrame(() => more(panel)))
})
addEventListener('scroll', () => requestAnimationFrame(stick), { passive: true })
addEventListener('resize', () => requestAnimationFrame(stick))
addEventListener('scroll', () => requestAnimationFrame(track), { passive: true })
const followed = () => {
  chooseLinked()
  showManual()
  requestAnimationFrame(track)
  requestAnimationFrame(stick)
}
addEventListener('hashchange', followed)
// Following a link leaves the Index first, so the page is shown when it scrolls to where the link
// goes; a link to where the page already is changes nothing else.
document.querySelector('nav[aria-label="Index"]').addEventListener('click', e => {
  const link = e.target.closest('a')
  if (!link) return
  showManual()
  measure()
  if (link.getAttribute('href') === location.hash) followed()
})
placed()
track()
stick()
const divider = document.createElement('div')
Object.assign(divider, { className: 'divider', tabIndex: 0, title: 'Drag to resize; double-click to reset' })
divider.setAttribute('role', 'separator')
divider.setAttribute('aria-orientation', 'vertical')
divider.setAttribute('aria-label', 'Resize the Index')
divider.setAttribute('aria-valuemin', 200)
const resize = px => {
  px = Math.round(Math.max(200, Math.min(px, innerWidth * 0.7)))
  document.body.style.setProperty('--sidebar', px + 'px')
  divider.setAttribute('aria-valuenow', px)
  divider.setAttribute('aria-valuemax', Math.round(innerWidth * 0.7))
  try { localStorage.setItem('gherkinspec-sidebar', px) } catch {}
}
try { const saved = Number(localStorage.getItem('gherkinspec-sidebar')); if (saved) resize(saved) } catch {}
divider.addEventListener('pointerdown', e => { divider.setPointerCapture(e.pointerId); divider.classList.add('dragging'); e.preventDefault() })
divider.addEventListener('pointermove', e => { if (divider.hasPointerCapture(e.pointerId)) resize(e.clientX) })
divider.addEventListener('pointerup', e => { divider.releasePointerCapture(e.pointerId); divider.classList.remove('dragging') })
divider.addEventListener('keydown', e => {
  const step = e.shiftKey ? 64 : 16, width = sidebar.getBoundingClientRect().width
  if (e.key === 'ArrowLeft') resize(width - step)
  else if (e.key === 'ArrowRight') resize(width + step)
  else return
  e.preventDefault()
})
divider.addEventListener('dblclick', () => {
  document.body.style.removeProperty('--sidebar')
  try { localStorage.removeItem('gherkinspec-sidebar') } catch {}
})
sidebar.append(divider)
divider.setAttribute('aria-valuenow', Math.round(sidebar.getBoundingClientRect().width))
divider.setAttribute('aria-valuemax', Math.round(innerWidth * 0.7))

// Each Examples table becomes a grid of rows to choose from: by clicking a row, or with the arrow
// keys, Home and End once it has focus. Only the chosen row is in the tab order. Its values fill the
// steps; the Outline's name keeps its parameters.
document.querySelectorAll('article.outline').forEach(outline => {
  const rows = [...outline.querySelectorAll('.examples tbody tr')]
  outline.querySelectorAll('.examples table').forEach(table => {
    table.setAttribute('role', 'grid')
    table.setAttribute('aria-label', 'Examples: choose one to show in the steps')
  })
  const choose = (i, focus) => {
    const values = JSON.parse(rows[i].dataset.values)
    outline.querySelectorAll('ol.steps var[data-param]').forEach(v => { if (v.dataset.param in values) v.textContent = values[v.dataset.param] })
    rows.forEach((row, j) => { row.setAttribute('aria-selected', String(i === j)); row.tabIndex = i === j ? 0 : -1 })
    if (focus) rows[i].focus()
  }
  rows.forEach((row, i) => {
    row.addEventListener('click', () => { choose(i); if (outline === current) follow(entryOf(outline)) })
    row.addEventListener('keydown', e => {
      const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: rows.length - 1, Enter: i, ' ': i }[e.key]
      if (to === undefined) return
      e.preventDefault()
      choose(Math.max(0, Math.min(to, rows.length - 1)), true)
    })
  })
  if (rows.length) choose(0)
})
// A link to one of an Outline's examples chooses it, and goes to the Outline.
function chooseLinked() {
  const id = decodeURIComponent(location.hash.slice(1))
  const row = id && document.querySelector('tr[data-entry="' + CSS.escape(id) + '"]')
  if (!row) return
  row.click()
  if (row.id) row.closest('article').scrollIntoView()
}
chooseLinked()
`

/** Scenarios condensed as in the index: those named like the one above them, or a rule's first named like it. */
type Group = { id:string, name:string, scenarios:SpecScenario[], layers:string[], row?:number }
/** A line of the index: a scenario, or one of an Outline's examples, with its values in its name. */
type Line = { name:string, scenario:SpecScenario, row?:number }

/** A spec as a web page, with its paths from `out`, the absolute path of the page. */
/**
 * A spec's manual, its web page, with its links from `out`, the page's absolute path. `asset` gives a
 * local file's link from the page, if it's not to be linked where it is: to its copy.
 */
export function renderHtml(spec:Spec, out = resolve(spec.dir, spec.config.html ?? '.', 'index.html'), asset?:(file:string) => string|undefined) {
  const { layers } = spec.config
  const repo = repository(spec.dir)
  const groups = Object.keys(LAYER_GROUPS) as (keyof typeof LAYER_GROUPS)[]

  // Ids from names, each once: "accounts--lifecycle--creating-an-account".
  const used = new Set<string>()
  const id = (name:string, parent?:string) => {
    const slug = name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'untitled'
    const base = parent ? `${parent}--${slug}` : slug
    let unique = base
    for (let i = 2; used.has(unique); i++) unique = `${base}-${i}`
    used.add(unique)
    return unique
  }

  const link = (path:string) => encodeURI(relative(dirname(out), path).split(sep).join('/'))
  const localUrl = (path:string) => asset?.(path) ?? link(path)
  /** HTML rendered from Markdown, with each local `src` and `href`, from `from`, changed to be from the page. */
  const rebase = (html:string, from:string) => html.replace(/(\s(?:src|href)\s*=\s*)(["'])(.*?)\2/gi, (all, attr:string, quote:string, value:string) => {
    const uri = value.replace(/&amp;/g, '&')
    if (!isLocalUri(uri)) return all
    const [, path, rest] = uri.match(/^([^?#]*)(.*)$/)!
    try { return `${attr}${quote}${escapeHtml(localUrl(resolve(from, decodeURI(path))) + rest)}${quote}` }
    catch { return all }
  })
  // The folder of the feature being written: its descriptions' paths are from it.
  let from = spec.dir
  /** What shows it: its layers; and what highlights it: those layers and their groups, unless it's
   * highlighted for others (a rule's entry, for the scenario in it). */
  const layerAttrs = (mine:string[], highlighted = mine) => {
    const inGroups = groups.filter(g => layers.some(l => l.group === g && highlighted.includes(l.name)))
    return ` data-layers="${mine.join(' ')}" data-highlight="${[...highlighted, ...inGroups].join(' ')}"`
  }
  const union = (lists:string[][]) => layers.map(l => l.name).filter(name => lists.some(list => list.includes(name)))
  /** A step, with an Outline's parameters as `<var>`s that the script fills in. */
  const withParams = (text:string, outline:boolean) => outline
    ? text.split(/(<[^<>]+>)/).map((part, i) => i % 2 ? `<var data-param="${escapeHtml(part.slice(1, -1))}">${escapeHtml(part)}</var>` : escapeHtml(part)).join('')
    : escapeHtml(text)
  /** A name, with its code spans as code, as in the index. */
  const named = (text:string, outline = false) => text.split(/(`[^`]*`)/).map((part, i) => i % 2 ? `<code>${escapeHtml(part.slice(1, -1))}</code>` : withParams(part, outline)).join('')

  const media = ({ type, text, uri, path }:SpecMedia, name:string) => {
    if (path) uri = localUrl(path) + (uri.match(/[?#].*$/)?.[0] ?? '')
    if (type === 'image') return `<img loading="lazy" src="${escapeHtml(uri)}" alt="${escapeHtml(text ?? name)}">`
    const label = text ?? (type === 'file' ? basename(uri.replace(/[?#].*$/, '')) : uri.replace(/^([a-z][a-z0-9+.-]*:)?\/\//i, '').replace(/\/$/, ''))
    return `<a href="${escapeHtml(uri)}">${escapeHtml(label)}</a>`
  }
  /** A description: its text as Markdown, and its images, files and links where they were written. */
  const description = (parts:SpecDescription, name:string) => {
    let html = '', text:string[] = []
    const flush = () => { if (text.join('').trim()) html += rebase(md.render(text.join('\n')), from); text = [] }
    for (const part of parts) {
      if (typeof part === 'string') text.push(part)
      else { flush(); html += `<p class="assets">${part.map(item => media(item, name)).join('<br>')}</p>` }
    }
    flush()
    return html && `<div class="description">${html}</div>`
  }

  // Gherkin, written as in an IDE: its keywords, "strings" and an Outline's <params> highlighted.
  const keyword = (word:string, colon = true) => `<span class="keyword">${escapeHtml(word)}${colon ? ':' : ''}</span>`
  const gherkinText = (text:string, outline:boolean) => text.split(/("[^"]*")/)
    .map((part, i) => i % 2 ? `<span class="string">${withParams(part, outline)}</span>` : withParams(part, outline)).join('')
  /** A data table, its columns lined up with spaces, as it's written. */
  const dataTable = (rows:string[][], outline:boolean) => {
    const widths = rows[0].map((_, c) => Math.max(...rows.map(row => (row[c] ?? '').length)))
    return `<pre class="datatable">${rows.map(row => `| ${row.map((cell, c) => withParams(cell, outline) + ' '.repeat(widths[c] - cell.length)).join(' | ')} |`).join('\n')}</pre>`
  }
  const steps = (list:SpecStep[], outline = false) => list.length ? `<ol class="steps">${list.map(step => `<li>${keyword(step.keyword, false)} ${gherkinText(step.text, outline)}${
    step.docString ? `<pre class="docstring"><span class="delimiter">${escapeHtml(step.docString.delimiter + (step.docString.mediaType ?? ''))}</span>\n${withParams(step.docString.content, outline)}\n<span class="delimiter">${escapeHtml(step.docString.delimiter)}</span></pre>` : ''}${
    step.dataTable ? dataTable(step.dataTable, outline) : ''}</li>`).join('')}</ol>` : ''

  /** A scenario's layers, each in its group's color. */
  const tags = (mine:string[]) => mine.length ? `<span class="tags">${mine.map(name => {
    const group = layers.find(l => l.name === name)?.group
    return `<span class="tag" style="--hue: var(--group-${group ?? 'other'}, var(--group-other))">${escapeHtml(name)}</span>`
  }).join('')}</span>` : ''
  /** A scenario: its name and layers, a line that sticks while it's on screen, then its Gherkin. */
  const scenario = (s:SpecScenario, entries = new Map<number, { id:string, target:boolean }>()) => `<article class="scenario${s.outline ? ' outline' : ''}"${layerAttrs(s.layers)}>
<h3><span class="name">${named(s.name, s.outline)}</span>${tags(s.layers)}</h3>
${description(s.description, s.name)}${steps(s.steps, s.outline)}${s.examplesTables.map((table, t) => `<section class="examples">
<h4>${keyword(table.keyword)}${table.name ? ` ${escapeHtml(table.name)}` : ''}</h4>${description(table.description, s.name)}
<div class="table-scroll"><table><thead><tr>${table.header.map(h => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead><tbody>${table.examples.map((row, i) => {
    const entry = entries.get(s.examplesTables.slice(0, t).reduce((n, other) => n + other.examples.length, 0) + i)
    return `<tr${entry ? `${entry.target ? ` id="${entry.id}"` : ''} data-entry="${entry.id}"` : ''} data-values="${escapeHtml(JSON.stringify(row))}">${table.header.map(h => `<td>${escapeHtml(row[h] ?? '')}</td>`).join('')}</tr>`
  }).join('')}</tbody></table></div>
</section>`).join('')}
</article>`

  /** A block's scenarios, each once, in the first of its groups. An Outline's example with an entry of
   * its own is its row, which the entry links to, unless it's the group the Outline is in. */
  const scenarios = (groups:Group[]) => {
    const home = new Map<SpecScenario, Group>(), entries = new Map<SpecScenario, Map<number, { id:string, target:boolean }>>()
    for (const g of groups) {
      for (const s of g.scenarios) if (!home.has(s)) home.set(s, g)
      if (g.row === undefined) continue
      const s = g.scenarios[0]
      if (!entries.has(s)) entries.set(s, new Map())
      entries.get(s)!.set(g.row, { id: g.id, target: home.get(s) !== g })
    }
    return groups.map(g => {
      const mine = g.scenarios.filter(s => home.get(s) === g)
      return mine.length ? `<div class="group" id="${g.id}">${mine.map(s => scenario(s, entries.get(s))).join('\n')}</div>` : ''
    }).join('\n')
  }

  /** A rule's scenarios, or a feature's outside of rules, condensed; the first may be condensed into the rule. */
  // As in the index, an Outline with parameters in its name is a line for each of its examples, unless
  // it's tagged @spec:merge.
  const lines = (scenarios:SpecScenario[]) => scenarios.flatMap((s):Line[] => {
    const rows = s.examplesTables.flatMap(table => table.examples)
    if (!s.outline || !/<[^>]+>/.test(s.name) || s.tags.some(tag => tag.toLowerCase() === '@spec:merge') || !rows.length) return [{ name: s.name, scenario: s }]
    return rows.map((row, i) => ({ name: s.name.replace(/<([^<>]+)>/g, (param, name) => row[name] ?? param), scenario: s, row: i }))
  })
  const condense = (scenarios:SpecScenario[], base:string, rule?:string) => {
    const out:Group[] = []
    for (const { name: lineName, scenario: s, row } of lines(scenarios)) {
      const above = out[out.length - 1]
      const name = above ? above.name : rule
      if (name !== undefined && (!lineName || name.toLowerCase() === lineName.toLowerCase())) {
        if (above) { if (!above.scenarios.includes(s)) above.scenarios.push(s); above.layers = union([above.layers, s.layers]); continue }
      }
      const intoRule = !above && rule !== undefined && (!lineName || rule.toLowerCase() === lineName.toLowerCase())
      out.push({ id: id(intoRule ? rule! : lineName, base), name: intoRule ? rule! : lineName, scenarios: [s], layers: s.layers, row })
    }
    return out
  }

  // The sidebar, and the views it links to, built together so they share their ids. Each subject is
  // one view: its banner (its name and description, and the shown subheading's), its own rules, and its
  // subheadings, each a view of its own inside it.
  const sidebar:string[] = [], views:string[] = []
  type Block = { id:string, name?:string, keyword?:string, description:SpecDescription, background?:SpecBackground, groups:Group[] }
  const feature = (f:SpecFeature, subject:string, subheading?:string) => {
    from = dirname(f.path)
    const viewId = subheading ? id(subheading, subjectIds.get(subject)) : id(subject)
    const blocks:Block[] = []
    if (f.scenarios.length) {
      const blockId = id('scenarios', viewId)
      blocks.push({ id: blockId, description: [], background: f.background, groups: condense(f.scenarios, blockId) })
    }
    for (const rule of f.rules) {
      const blockId = id(rule.name, viewId)
      // The feature's Background steps, then the rule's.
      const background = f.background || rule.background
        ? { keyword: (f.background ?? rule.background)!.keyword, name: '', description: [], steps: [...f.background?.steps ?? [], ...rule.background?.steps ?? []] }
        : undefined
      blocks.push({ id: blockId, name: rule.name, keyword: rule.keyword, description: rule.description, background, groups: condense(rule.scenarios, blockId, rule.name) })
    }

    const entry = (g:Group, href:string, children = '') => `<li class="entry"${layerAttrs(union(g.scenarios.map(s => s.layers)))}><a href="#${href}">${named(g.name, g.row === undefined && g.scenarios.some(s => s.outline))}</a>${children}</li>`
    const entries = blocks.flatMap(block => {
      if (block.name === undefined) return block.groups.map(g => entry(g, g.id))
      const [first, ...rest] = block.groups
      const intoRule = first && first.name === block.name ? first : undefined
      const children = (intoRule ? rest : block.groups)
      const all = union(block.groups.flatMap(g => g.scenarios.map(s => s.layers)))
      // A rule's entry is highlighted only for the scenario with its name, in it.
      return [`<li class="entry"${layerAttrs(all, intoRule ? union(intoRule.scenarios.map(s => s.layers)) : [])}><a href="#${block.id}">${named(block.name)}</a>${children.length ? `<ul>${children.map(g => entry(g, g.id)).join('')}</ul>` : ''}</li>`]
    })
    const name = subheading ?? subject
    // A rule is the Rule region; a feature's scenarios outside of rules are only a block.
    const rules = blocks.map(block => `<${block.name !== undefined ? 'section aria-label="Rule" class="rule named"' : 'div class="rule"'} id="${block.id}">
${block.name !== undefined ? `<h3 class="rule-line">${named(block.name)}</h3>${description(block.description, block.name)}` : ''}
${block.background?.steps.length ? `<section class="background" aria-label="Background"><details><summary>${keyword(block.background.keyword, false)}</summary>
${steps(block.background.steps)}</details></section>` : '<p class="no-background">No Background.</p>'}
<section aria-label="Scenario">${scenarios(block.groups)}</section>
</${block.name !== undefined ? 'section' : 'div'}>`).join('\n')
    return { viewId, entries, rules, description: description(f.description, name) }
  }

  /** A subject's or subheading's link, and what's in it, which can be collapsed: open at first. The
   *  triangle before the name is a summary of its own, so it never holds the link. */
  const collapsible = (name:string, id:string, items:string[]) => `<a href="#${id}">${escapeHtml(name)}</a>${items.length
    ? `<details open><summary aria-label="Contents of ${escapeHtml(name)}"></summary><ul>${items.join('')}</ul></details>` : ''}`
  const subjectIds = new Map<string, string>()
  for (const subject of spec.subjects) {
    const own = subject.feature ? feature(subject.feature, subject.name) : undefined
    const subjectId = own?.viewId ?? id(subject.name)
    subjectIds.set(subject.name, subjectId)
    const subheadings = subject.subheadings.map(f => ({ name: f.subheading, ...feature(f, subject.name, f.subheading) }))
    const items = [...own?.entries ?? [], ...subheadings.map(f => `<li class="subheading">${collapsible(f.name, f.viewId, f.entries)}</li>`)]
    sidebar.push(`<li class="subject">${collapsible(subject.name, subjectId, items)}</li>`)
    views.push(`<article class="subject" id="${subjectId}">
<section class="banner" aria-label="Feature">
<div class="banner-subject"><h2><a href="#${subjectId}">${escapeHtml(subject.name)}</a></h2>${own?.description ?? ''}</div>
</section>
<div class="own">${own?.rules ?? ''}</div>
${subheadings.map(f => `<div class="subheading" id="${f.viewId}"><section class="banner" aria-label="Subheading"><h3>${escapeHtml(f.name)}</h3>${f.description}</section>${f.rules}</div>`).join('\n')}
</article>`)
  }

  // The view controls, as chips, in a collapsible Settings section: highlighting a group's or a layer's
  // rules and scenarios, and showing each layer's. A group's are those only in its layers; a rule or
  // scenario shows if any of its layers do. A group's highlight overrides its layers', which are
  // turned off while it's on.
  const layerId = (name:string) => name.replace(/^@/, '').replace(/[^\w-]/g, '-')
  const groupColor:Record<string, string> = { behavior: 'var(--group-behavior)', interaction: 'var(--group-interaction)' }
  // A layer's highlight is its group's color.
  const layerColor = (layer:{ group:string }) => groupColor[layer.group] ?? 'var(--group-other)'
  const usedGroups = groups.filter(g => layers.some(l => l.group === g))
  const chip = (control:string, label:string, text:string, { checked = false, color = '', className = 'chip' } = {}) =>
    `<label class="${className}"${color ? ` style="--hue: ${color}"` : ''}><input type="checkbox" id="${control}" aria-label="${escapeHtml(label)}"${checked ? ' checked' : ''}>${escapeHtml(text)}</label>`
  const controls = layers.length ? `
<fieldset><legend>Highlight</legend>${usedGroups.map(g => `<div class="chips" data-group="${g}">${[
    chip(`highlight-group-${g}`, `Highlight ${g}`, g, { color: groupColor[g] }),
    ...layers.flatMap(l => l.group === g ? [chip(`highlight-${layerId(l.name)}`, `Highlight ${l.name}`, l.name, { color: layerColor(l), className: 'chip in-group' })] : []),
  ].join('')}</div>`).join('')}</fieldset>
<fieldset><legend>Show</legend><div class="chips">${layers.map(l => chip(`show-${layerId(l.name)}`, `Show ${l.name}`, l.name, { checked: true })).join('')}</div></fieldset>` : ''
  const groupOn = (layer:string) => `#highlight-group-${layers.find(l => l.name === layer)!.group}:checked`
  const layerStyle = layers.length ? [
    ...layers.map(l => `body:has(#highlight-${layerId(l.name)}:checked):not(:has(${groupOn(l.name)})) :is(li, article)[data-highlight~="${l.name}"] { background: ${layerColor(l)} }`),
    // After the layers', so a group's highlight wins.
    ...usedGroups.map(g => `body:has(#highlight-group-${g}:checked) :is(li, article)[data-highlight~="${g}"] { background: ${groupColor[g]} }
body:has(#highlight-group-${g}:checked) .chips[data-group="${g}"] .in-group { opacity: .45; pointer-events: none }`),
    // Only in browsers with :has(), so the others hide nothing.
    `@supports selector(:has(*)) { :is(li, article)[data-layers] { display: none } }`,
    ...layers.map(l => `body:has(#show-${layerId(l.name)}:checked) li[data-layers~="${l.name}"] { display: list-item }
body:has(#show-${layerId(l.name)}:checked) article[data-layers~="${l.name}"] { display: block }`),
  ].join('\n') : ''

  const layerList = layers.length ? `<h2>Layers</h2><ul>${usedGroups.map(g => `<li>${g[0].toUpperCase()}${g.slice(1)}<ul>${
    layers.filter(l => l.group === g).map(l => `<li><code>${escapeHtml(l.name)}</code>${l.description ? `: ${escapeHtml(l.description)}` : ''}</li>`).join('')}</ul></li>`).join('')}</ul>` : ''
  // The README's text above its index (all of it, if the index isn't in it yet), and its first heading.
  const readmePath = resolve(spec.dir, spec.config.readme)
  const readmeText = existsSync(readmePath) ? readFileSync(readmePath, 'utf8') : ''
  // All of the README's text, without its index (or the start of one with no end), is the front page.
  const readme = readmeText.replace(/<!-- GherkinSpec\b[\s\S]*?(<!-- \/GherkinSpec -->|$)/, '')
  const heading = readme.match(/^#\s+(.+?)\s*#*\s*$/m)
  const title = heading?.[1] ?? basename(spec.dir)
  const intro = heading ? readme.replace(heading[0], '') : readme

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
${GENERATOR}
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>${STYLE}${layerStyle}</style>
</head>
<body>
<nav aria-label="Index">
<div class="nav-top"><p class="title"><a href="#top">${escapeHtml(title)}</a></p></div>
<ul>${sidebar.join('\n')}</ul>
</nav>
<main>
<section class="overview" id="top" aria-label="Overview">
<header class="banner"><h1>${escapeHtml(title)}</h1>${intro.trim() ? `<div class="description readme">${rebase(readmeMd.render(intro), dirname(readmePath))}</div>` : ''}</header>
${layerList}<h2>Subjects</h2><ul>${spec.subjects.map(s => `<li><a href="#${subjectIds.get(s.name)}">${escapeHtml(s.name)}</a></li>`).join('')}</ul></section>
${views.join('\n')}
</main>
<section class="settings" aria-label="Settings">
<div class="setting"><label for="descriptions">Descriptions</label> <select id="descriptions">${options(DESCRIPTIONS)}</select></div>
<div class="setting backgrounds"><label for="backgrounds">Backgrounds</label> <select id="backgrounds">${options(BACKGROUNDS)}</select></div>${controls}
</section>
<nav aria-label="App bar">
<label class="small show-index"><input type="radio" name="screen" id="screen-index" value="index">${icon.index}<span>Show Index</span></label>
<label class="small hide-index" for="screen-manual">${icon.index}<span>Hide Index</span></label>
<label class="small"><input type="radio" name="screen" id="screen-manual" value="manual" checked>${icon.manual}<span>Manual</span></label>
<label class="small"><input type="radio" name="screen" id="screen-settings" value="settings">${icon.settings}<span>Settings</span></label>
<label class="large"><input type="checkbox" id="hide-index">${icon.index}<span class="when-off">Hide Index</span><span class="when-on">Show Index</span></label>
<label class="large"><input type="checkbox" id="show-settings">${icon.settings}<span>Settings</span></label>
${repo ? `<a href="${escapeHtml(repo.url)}">${repo.github ? icon.github : icon.repository}<span>${repo.name}</span></a>` : ''}
</nav>
<script>${SCRIPT}</script>
</body>
</html>
`
}

// The Settings' choices of descriptions: at first, they stick on larger screens, and only show on small ones.
const DESCRIPTIONS = [['', 'Automatic'], ['hidden', 'Hidden'], ['shown', 'Shown'], ['sticky', 'Sticky']]
// ...and of Backgrounds: at first, beside the scenarios where they fit, and collapsed above them elsewhere.
const BACKGROUNDS = [['', 'Automatic'], ['collapsed', 'Collapsed'], ['expanded', 'Expanded'], ['sidebar', 'Sidebar']]
const options = (choices:string[][]) => choices.map(([value, text]) => `<option value="${value}"${value ? '' : ' selected'}>${text}</option>`).join('')
/** The mark of a page gherkinspec wrote. */
const GENERATOR = '<meta name="generator" content="gherkinspec">'

export type SpecHtml = {
  spec:Spec
  /** The page's absolute path: the manual's folder's index.html; none without a folder. */
  path?:string
  /** Whether the page was written. It isn't into a folder that isn't a manual's. */
  written:boolean
  /** Whether the page was changed. */
  changed:boolean
  /** The absolute paths of the assets copied into the folder. */
  copied:string[]
  errors:SpecIssue[]
  warnings:SpecIssue[]
}

/**
 * Writes a spec's manual: its web page, the index.html in its folder, which must be empty or hold a
 * manual gherkinspec wrote. The folder is `folder` (absolute, or from the spec's folder), or else the
 * spec's `html` setting; with neither, nothing is written, and it's a "No manual folder" error. Nothing in it is deleted. With `copyAssets`, each local file it shows is
 * copied into its `assets` folder, at its path in the project, and shown from there, unless it can't
 * be linked. Throws a SpecConfigError if the spec's file is wrong.
 */
export async function writeHtml({ file, folder: given, copyAssets = false }:{ file:string, folder?:string, copyAssets?:boolean }):Promise<SpecHtml> {
  const spec = await parseSpec(file)
  const errors = [...spec.errors]
  if (!given && !spec.config.html) {
    errors.push({ type: 'No manual folder', message: 'No manual folder: set html in the spec\'s file, or give one: gherkinspec html --out manual' })
    return { spec, written: false, changed: false, copied: [], errors, warnings: spec.warnings }
  }
  const folder = resolve(spec.dir, given ?? spec.config.html!)
  const path = join(folder, 'index.html')
  const ours = existsSync(path) && readFileSync(path, 'utf8').includes(GENERATOR)
  if (existsSync(folder) && readdirSync(folder).length && !ours) {
    const name = relative(spec.dir, folder).split(sep).join('/') || '.'
    errors.push({ type: 'Not a manual', message: `Not a manual: ${name} isn't empty, and gherkinspec didn't write its index.html` })
    return { spec, path, written: false, changed: false, copied: [], errors, warnings: spec.warnings }
  }

  // Which files it shows, from a first rendering; those that can be linked, and are files, are copied.
  const copies = new Map<string, string>()
  if (copyAssets) {
    const shown = new Set<string>()
    renderHtml(spec, path, file => { shown.add(file); return undefined })
    const project = projectOf(spec.dir)
    const { refused, error } = refusedFiles([...shown], project)
    if (error && !errors.some(e => e.message === error.message)) errors.push(error)
    // Without knowing what git ignores, nothing is copied.
    if (!error) for (const file of shown) {
      if (!refused.has(file) && existsSync(file) && statSync(file).isFile()) copies.set(file, `assets/${relative(project.dir, file).split(sep).join('/')}`)
    }
  }
  const text = renderHtml(spec, path, file => copies.has(file) ? encodeURI(copies.get(file)!) : undefined)
  const changed = !existsSync(path) || readFileSync(path, 'utf8') !== text
  if (changed) {
    mkdirSync(folder, { recursive: true })
    writeFileSync(path, text)
  }
  for (const [from, to] of copies) {
    mkdirSync(dirname(join(folder, to)), { recursive: true })
    copyFileSync(from, join(folder, to))
  }
  return { spec, path, written: true, changed, copied: [...copies.keys()], errors, warnings: spec.warnings }
}

/**
 * A spec as JSON: what parseSpec() returns, without each feature's Gherkin AST, and with its paths
 * from the spec's directory, so it's the same on every machine.
 */
export function specJson(spec:Spec) {
  return JSON.stringify(spec, function (key, value) {
    if (key === 'feature' && 'subheading' in this) return undefined
    if (key === 'dir') return '.'
    if (key === 'path' && typeof value === 'string') return relative(spec.dir, value).split(sep).join('/')
    return value
  }, 2)
}
