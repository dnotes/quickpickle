// The web page's styles. The rules for each layer's controls are written by html.ts, from the spec's layers.
export const STYLE = `
:root { color-scheme: light dark; --mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font: 15px/1.5 system-ui, sans-serif; color: var(--fg); background: var(--bg);
  --line: #d0d7de; --muted: #57606a; --accent: #0969da; --code: #f6f8fa; --fg: #1f2328; --bg: #fff; --soft: #ddf4ff; --current: #f6faff; --banner-bg: #eef3f8; --banner-line: #c8d3df; --keyword: #0550ae; --string: #116329; --code-line: #eaeef2; --text2: #424a53; --var-line: #afb8c1;
  --group-behavior: hsl(210 90% 87%); --group-interaction: hsl(140 55% 82%); --group-other: hsl(0 0% 88%); --shadow: rgba(31, 35, 40, .06); --shadow-strong: rgba(31, 35, 40, .25) }
/* The system's dark mode. */
@media (prefers-color-scheme: dark) { :root {
  --line: #30363d; --muted: #8b949e; --accent: #4493f8; --code: #161b22; --fg: #e6edf3; --bg: #0d1117; --soft: #12305a; --current: #111c2c; --banner-bg: #161d27; --banner-line: #30363d; --keyword: #79c0ff; --string: #7ee787; --code-line: #21262d; --text2: #c9d1d9; --var-line: #484f58;
  --group-behavior: hsl(210 45% 26%); --group-interaction: hsl(140 35% 22%); --group-other: hsl(0 0% 25%); --shadow: rgba(0, 0, 0, .4); --shadow-strong: rgba(0, 0, 0, .7) } }
* { box-sizing: border-box }
.visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap }
/* The App bar: the same buttons on every screen, and a link to the project's repository, if it has one:
   across the bottom on small screens, each an icon above its name, and at the top of the right corner on
   larger ones, only icons, their names read only by screen readers. On small screens they're radios, one
   screen at a time: the Manual, the Index or the Settings; on larger ones, checkboxes that hide the Index
   (the Sidebar) and show the Settings, below the App bar. */
:root { --app-bar: 10.5rem; --app-bar-height: 3.6rem }
nav[aria-label="App bar"] { position: fixed; z-index: 20; display: flex; gap: .2rem; padding: .2rem; background: var(--bg) }
nav[aria-label="App bar"] :is(label, a) { position: relative; text-decoration: none; display: flex; flex-direction: column; align-items: center; gap: .1rem; min-width: 4.8rem; padding: .3rem .4rem; border-radius: 6px; font-size: .72rem; line-height: 1.2; color: var(--muted); cursor: pointer; user-select: none; white-space: nowrap }
nav[aria-label="App bar"] svg { width: 1.3rem; height: 1.3rem }
nav[aria-label="App bar"] input { position: absolute; width: 1px; height: 1px; margin: 0; opacity: 0; pointer-events: none }
nav[aria-label="App bar"] :is(label, a):hover { color: var(--accent) }
nav[aria-label="App bar"] :is(label:has(input:focus-visible), a:focus-visible) { outline: 2px solid var(--accent) }
nav[aria-label="App bar"] label:has(:is([name="screen"], #show-settings):checked) { color: var(--fg); background: var(--soft); font-weight: 600 }
nav[aria-label="App bar"] label:has(:is([name="screen"], #show-settings):checked) svg { color: var(--accent) }
nav[aria-label="App bar"] .when-on, nav[aria-label="App bar"] label:has(#hide-index:checked) .when-off { display: none }
nav[aria-label="App bar"] label:has(#hide-index:checked) .when-on { display: inline }
.settings { display: none; position: fixed; z-index: 20; overflow: auto; padding: .8rem 1rem; background: var(--code); font-size: .9rem }
.settings .setting { display: flex; align-items: center; gap: .6rem; margin-bottom: .6rem; font-weight: 700; font-size: .7rem; letter-spacing: .08em; text-transform: uppercase; color: var(--muted) }
.settings select { font: inherit; font-size: .85rem; letter-spacing: normal; text-transform: none; font-weight: 400; color: var(--fg); background: var(--bg); border: 1px solid var(--line); border-radius: 6px; padding: .15rem .3rem }
@media not all and (max-width: 64rem) {
  :root { --app-bar: 9.5rem; --app-bar-height: 2.7rem }
  nav[aria-label="App bar"] { top: 0; right: .75rem; border: 1px solid var(--line); border-top: 0; border-radius: 0 0 10px 10px; box-shadow: 0 1px 4px var(--shadow) }
  nav[aria-label="App bar"] .small { display: none }
  nav[aria-label="App bar"] :is(label, a) { min-width: 0; padding: .45rem }
  /* Each name covers its button, unseen, so the button is clicked wherever it's named. */
  nav[aria-label="App bar"] :is(label, a) > span { position: absolute; inset: 0; overflow: hidden; color: transparent; white-space: nowrap }
  body:has(#show-settings:checked) .settings { display: block; top: calc(var(--app-bar-height) + .5rem); right: .75rem; width: min(26rem, 100vw - 1.5rem); max-height: 70vh; border: 1px solid var(--line); border-radius: 10px; box-shadow: 0 4px 12px var(--shadow-strong) }
  body:has(#hide-index:checked) { grid-template-columns: 1fr }
  body:has(#hide-index:checked) :is(nav[aria-label="Index"], .divider) { display: none }
  /* The banners leave room for the App bar, and what's beside it. */
  .banner { padding-right: calc(var(--gutter) + var(--app-bar)) }
  html.js .rule > section.background.full .fullscreen { right: calc(var(--app-bar) + 1.5rem) !important }
}
body { margin: 0; display: grid; grid-template-columns: var(--sidebar, 30rem) 1fr; min-height: 100vh }
/* The divider between the Sidebar and the page, added by the script: drag it, or use the arrow keys. */
.divider { position: fixed; top: 0; bottom: 0; left: calc(var(--sidebar, 30rem) - 3px); width: 6px; cursor: col-resize; touch-action: none; z-index: 1 }
.divider:hover, .divider:focus-visible, .divider.dragging { background: var(--accent); outline: none }
nav[aria-label="Index"] { background: var(--code); border-right: 1px solid var(--line); padding: 1rem; overflow: auto; max-height: 100vh; position: sticky; top: 0; font-size: .9rem }
@media (max-width: 64rem) {
  body { grid-template-columns: 1fr }
  nav[aria-label="Index"] { position: static; max-height: none; border-right: 0; border-bottom: 1px solid var(--line) }
  .divider { display: none }
}
/* The Sidebar's heading sticks at its top. */
nav .nav-top { position: sticky; top: -1rem; z-index: 2; display: flex; flex-wrap: wrap; align-items: center; gap: .5rem; margin: -1rem -1rem 1rem; padding: 1rem 1rem .6rem; background: var(--code); border-bottom: 2px solid var(--accent) }
nav .title { flex: 1; font-size: 1.15rem; font-weight: 700; margin: 0 }
nav ul { padding-left: 1.2rem; margin: .15rem 0 }
nav > ul, nav :is(.subject, .subheading) > details > ul { list-style: none; padding-left: 0 }
nav li.entry { list-style: disc; margin-left: 1.1rem }
nav li.entry li.entry { list-style: circle; margin-left: 0 }
nav li { margin: .1rem 0 }
/* The scenario being read, and the rule, subheading and subject it's in. */
/* The scenario being read: tinted, with a bar like its own on the page, in its usual color and weight so
   it neither looks like a link nor changes its line. */
nav a[aria-current="location"] { background: var(--soft); border-radius: 0 3px 3px 0; box-shadow: 0 0 0 2px var(--soft), -5px 0 0 var(--accent) }
nav li::marker { color: var(--muted) }
nav a { color: inherit; text-decoration: none }
nav a:hover { color: var(--accent); text-decoration: underline }
nav .subject { margin-top: 1.1rem }
nav .subject > a { display: block; font-size: 1rem; font-weight: 700; padding-bottom: .2rem; border-bottom: 2px solid var(--line) }
/* A subheading is a heading, not an item of the list. */
nav li.subheading { list-style: none; margin: .9rem 0 .2rem }
nav .subheading > a { display: block; font-size: .85rem; font-weight: 600; color: var(--muted); padding-left: .4rem; border-left: 2px solid var(--line) }
nav .subheading > details > ul { margin-top: .3rem }
/* A subject or subheading collapses with the triangle before its name, a summary of its own, over the
   space before the name; its name is a link to it. */
nav :is(.subject, .subheading) { position: relative }
nav summary { position: absolute; top: 0; left: 0; width: 1.3em; height: 1.5em; display: flex; align-items: center; list-style: none; cursor: pointer; border-radius: 3px }
nav .subheading > details > summary { left: calc(.4rem + 2px) }
nav summary:hover { color: var(--accent) }
nav summary:focus-visible { outline: 2px solid var(--accent) }
nav summary::-webkit-details-marker { display: none }
nav summary::before { content: ""; display: inline-block; width: 0; height: 0; margin: 0; border: .3em solid transparent; border-left: .45em solid currentColor; border-right: 0; vertical-align: middle; transition: transform .15s }
nav details[open] > summary::before { transform: rotate(90deg) }
nav .subject > a::before, nav .subheading > a::before { content: ""; display: inline-block; width: .9em }
fieldset { border: 0; margin: 0 0 .6rem; padding: 0 }
legend { font-weight: 700; font-size: .7rem; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); margin-bottom: .3rem }
.settings fieldset { margin-top: .5rem }
.chips { display: flex; flex-wrap: wrap; gap: .3rem; margin-bottom: .3rem }
.chip { display: inline-flex; align-items: center; gap: .3em; padding: .05rem .55rem .05rem .35rem; border: 1px solid var(--line); border-radius: 999px; font-size: .72rem; cursor: pointer; user-select: none; background: var(--bg) }
.chip:has(input:disabled) { opacity: .45; cursor: default }
.chip:hover { border-color: var(--accent) }
.chip input { appearance: none; margin: 0; width: 1.05em; height: 1.05em; border: 1.5px solid var(--muted); border-radius: 50%; display: grid; place-content: center; cursor: pointer }
.chip input:checked { background: var(--accent) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M4 8.5l2.5 2.5L12 5.5' fill='none' stroke='white' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center / 100% no-repeat; border-color: var(--accent) }
.chip:has(input:checked) { border-color: var(--accent); background: var(--hue, var(--soft)) }
.chip input:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px }
main { --gutter: 2rem; padding: 0 var(--gutter) 1.5rem; min-width: 0 }
.description { max-width: 75ch }
h1 { font-size: 1.3rem; margin: 0 0 .8rem }
section[aria-label] { margin-bottom: 1.5rem }
/* The banner: the subject and subheading shown (or the README's title and intro). It's set apart, across
   the page, and it sticks, so where you are in the spec is always shown, as the Settings choose (see
   below). Rules and scenarios slide under it. */
.banner { position: sticky; top: 0; z-index: 5; display: flex; flex-direction: column; gap: .3rem; margin: 0 calc(-1 * var(--gutter)) 1.2rem; padding: .8rem var(--gutter) .7rem; background: var(--banner-bg); border-bottom: 1px solid var(--banner-line); box-shadow: 0 2px 6px var(--shadow) }
.banner :is(h1, h2, h3) { margin: 0 }
.overview .banner h1 { font-size: 1.35rem }
.banner h2 { font-size: 1.35rem }
.banner h2 a { color: inherit; text-decoration: none }
.banner h3 { font-size: 1.1rem; color: var(--muted) }
.banner .description { max-height: 9em; overflow: auto; font-size: .95rem }
.banner .description > :first-child { margin-top: 0 }
.banner .description > :last-child { margin-bottom: 0 }
.banner .description.expanded { max-height: none }
.banner .more { align-self: flex-start; font: inherit; font-size: .8rem; color: var(--accent); background: none; border: 0; padding: 0; cursor: pointer }
.subheading { scroll-margin-top: var(--subject-banner, 0px) }
/* A subheading's banner, in the page like a subject's: it sticks below the subject's while the subheading is read. */
.subheading > .banner { top: var(--subject-banner, 0px); z-index: 4; padding-top: .5rem; padding-bottom: .5rem }
/* Descriptions, as the Settings choose: hidden, shown, or shown and sticking with their subject's and
   subheading's banners. At first they stick on larger screens, and scroll away on small ones. */
body:has(#descriptions [value="hidden"]:checked) main :is(.description:not(.readme), .more) { display: none }
body:has(#descriptions [value="shown"]:checked) .banner { position: relative }
@media (max-width: 64rem) { body:not(:has(#descriptions [value="sticky"]:checked)) .banner { position: relative } }
/* The front page's banner is all of the README's text above the index, and scrolls away. */
.overview .banner { position: relative }
.overview .banner .description { max-height: none }
@media (min-width: 64rem) {
  /* Scenarios click into place below what sticks above them; without the script, below the banner. */
  html { scroll-snap-type: y proximity }
  html:not(.js) { scroll-padding-top: 12rem }
  article.scenario, .rule.named { scroll-snap-align: start }
}

/* Gherkin, as in an IDE, indented as in a feature file: rules under the feature, their scenarios
   under them, and steps under those. Descriptions stay prose. */
:root { --rule-line: 2.1rem }
.rule-line, article.scenario, .examples table, section.background { font-family: var(--mono); font-size: .85rem }
.description { font-family: system-ui, sans-serif; font-size: .95rem }
.rule.named { margin: 0 0 1.5rem }
.rule.named > .description { margin-left: 2ch }
.rule-line { font-weight: 700; margin: 0; min-height: var(--rule-line); padding: .35rem 0; line-height: 1.45; background: var(--bg) }
.rule.named > section[aria-label="Scenario"] { margin-left: 2ch }
/* Scenarios are apart, with no box; the one linked to, or marked beside the Background, has a bar. */
article.scenario { min-width: 0; border-left: 3px solid transparent; padding: 0 0 .3rem calc(1ch - 3px); margin: 0 0 1.4rem -1ch; line-height: 1.6 }
article.scenario h3 { display: flex; align-items: baseline; gap: 1ch; font-size: inherit; font-weight: 700; color: var(--muted); margin: 0; padding: .3rem 0 .1rem; background: var(--bg) }
/* All the scenario's layers, at the end of its name. */
article.scenario h3 .tags { margin-left: auto; display: flex; flex-wrap: wrap; justify-content: flex-end; gap: .3rem; font-weight: 400 }
.tag { font-size: .75rem; color: var(--fg); background: var(--hue); border-radius: 999px; padding: 0 .5rem; white-space: nowrap }
article.scenario h4 { font-size: inherit; font-weight: 400; margin: .8rem 0 .2rem }
.group:target article.scenario, article.scenario:target, article.scenario:has(tr:target) { border-left-color: var(--accent); background: var(--current) }
.group:target article.scenario h3, article.scenario:target h3, article.scenario:has(tr:target) h3 { background: var(--current) }
.keyword { font-weight: 600; color: var(--keyword) }
.string { color: var(--string) }
ol.steps { list-style: none; padding-left: 2ch; margin: .2rem 0 }
ol.steps > li { padding-left: 2ch; text-indent: -2ch }
ol.steps > li > pre { text-indent: 0 }
pre.docstring, pre.datatable { width: fit-content; max-width: 100%; margin: .15rem 0 .35rem; padding: .35rem .7rem; background: var(--code); border: 1px solid var(--code-line); border-radius: 4px; color: var(--string); overflow-x: auto }
pre.datatable { color: inherit }
.delimiter { color: var(--muted) }

/* Each rule's Background: collapsed in it, or with the script on wide screens, a pane beside its
   scenarios that sticks while they're on screen, naming the one at reading height. */
section.background { margin: .3rem 0 .8rem 2ch; border: 1px solid var(--line); border-radius: 6px; background: var(--code); color: var(--text2); width: fit-content; max-width: 100% }
section.background > details > summary { cursor: pointer; padding: .3rem .8rem }
section.background > details > ol.steps { padding: 0 .8rem .5rem 2ch; margin: 0 }
html.js article.scenario.current { border-left-color: var(--accent); background: var(--current) }
html.js article.scenario.current h3 { background: var(--current) }
section.background .fullscreen { display: flex; align-items: center; gap: .3rem; font: inherit; font-size: .72rem; color: var(--muted); background: var(--bg); border: 1px solid var(--line); border-radius: 999px; padding: .1rem .6rem; cursor: pointer }
section.background .fullscreen svg { width: .9rem; height: .9rem }
section.background .fullscreen:hover { border-color: var(--accent) }

/* With the script, each rule's Background is open, and the rule's line, its Background and each
   scenario's name stick below the banner, in that order: a panel of at most 5 lines here, in a
   narrow page, or a pane beside the scenarios in a wide one. The script measures the banner and the
   panel. The Settings choose which, or put them all above the scenarios. Without the script, the
   Settings can't, so they don't offer it. */
html:not(.js) .settings .backgrounds { display: none }
main { container: page / inline-size }
/* Room to scroll past the end, so a link to the last scenario puts it where it goes. */
main { padding-bottom: 75vh }
/* What sticks is opaque out to the left edge, and between each other, so nothing shows through. */
html.js .rule-line { position: sticky; top: var(--banner, 0px); z-index: 3; box-shadow: -2ch 0 0 var(--bg) }
/* Above the scenarios, the panel sticks, collapsed; opened, it shows at most 5 lines. */
html.js .rule > section.background { position: sticky; top: calc(var(--banner, 0px) + var(--rule-line)); z-index: 2; width: auto; margin: .2rem 0 .5rem 2ch; box-shadow: 0 0 0 1px var(--line), -2ch .5rem 0 .5rem var(--bg) }
html.js .rule:not(.named) > section.background { top: var(--banner, 0px); margin-left: 0 }
html.js section.background > details { max-height: calc(6 * 1.6em + .8rem); overflow: auto }
html.js section.background > details > summary { position: sticky; top: 0; background: var(--code); padding-right: 7.5rem }
section.background .fullscreen { position: absolute; top: .25rem; right: .4rem; z-index: 1 }
/* Steps that don't fit: a shadow under the name when there are more above, and a line saying so,
   fading them out, when there are more below. */
section.background details.more-above > summary { box-shadow: 0 4px 6px -4px var(--shadow-strong) }
section.background details.more-below::after { content: "↓ more"; display: block; position: sticky; bottom: 0; padding: 1.2rem .8rem .25rem; font-size: .75rem; color: var(--muted); background: linear-gradient(transparent, var(--code) 60%); pointer-events: none }
/* A scenario's name covers what scrolls under it, out to the edge, keeping the scenario's bar. */
html.js article.scenario h3 { margin-left: -1ch; padding-left: calc(1ch - 3px); border-left: 3px solid var(--bar, transparent); background: var(--tint, var(--bg)); box-shadow: -2ch 0 0 var(--bg) }
/* Below a panel, a little room; with none, nothing between the lines. */
html.js .rule:has(> section.background) { --gap: .5rem }
html.js article.scenario.current, .group:target article.scenario, article.scenario:target, article.scenario:has(tr:target) { --bar: var(--accent); --tint: var(--current) }
html.js .rule.named article.scenario h3 { position: sticky; top: calc(var(--banner, 0px) + var(--rule-line) + var(--panel, 0px) + var(--gap, 0px)); z-index: 1 }
html.js .rule:not(.named) article.scenario h3 { position: sticky; top: calc(var(--banner, 0px) + var(--panel, 0px) + var(--gap, 0px)); z-index: 1 }
html.js .rule > .split, .no-background { display: none }
/* Links and snapping bring a scenario to just below the lines and panel that stick above it. */
html.js .rule { scroll-margin-top: var(--banner, 0px) }
html.js .rule.named :is(.group, article.scenario) { scroll-margin-top: calc(var(--banner, 0px) + var(--rule-line) + var(--panel, 0px) + var(--gap, 0px)) }
html.js .rule:not(.named) :is(.group, article.scenario) { scroll-margin-top: calc(var(--banner, 0px) + var(--panel, 0px) + var(--gap, 0px)) }
html.js .rule > section.background.full { position: fixed; inset: 0; z-index: 10; margin: 0; border-radius: 0; overflow: auto }
html.js .rule > section.background.full > details { max-height: none }
@container page (min-width: 48rem) {
  /* Every rule's scenarios are the same width: --split of it, 50% at first, which the dividers change. */
  html.js:not(.inline-background) .rule { display: grid; grid-template-columns: minmax(0, calc(var(--split, 50%) - .75rem)) 1.5rem minmax(0, 1fr); align-items: start }
  html.js:not(.inline-background) .rule > * { grid-column: 1; min-width: 0 }
  html.js:not(.inline-background) .rule > .rule-line { grid-column: 1 / -1 }
  html.js:not(.inline-background) .rule > .split { grid-column: 2; grid-row: 2 / span 3; align-self: stretch; cursor: col-resize; touch-action: none; display: flex; justify-content: center }
  html.js:not(.inline-background) .rule > .split::before { content: ""; width: 1px; background: var(--line) }
  html.js:not(.inline-background) .rule > .split:hover::before, html.js:not(.inline-background) .rule > .split:focus-visible::before, html.js:not(.inline-background) .rule > .split.dragging::before { width: 3px; background: var(--accent) }
  html.js:not(.inline-background) .rule > .split:focus-visible { outline: none }
  /* Beside the scenarios, the pane is always open, and shows only once it's at the top of its
     column, so it seems to change from rule to rule rather than scroll. */
  html.js:not(.inline-background) .rule > :is(section.background, .no-background) { transition: opacity .15s, visibility .15s }
  html.js:not(.inline-background) .rule > :is(section.background, .no-background):not(.showing, .full) { visibility: hidden; opacity: 0 }
  html.js:not(.inline-background) section.background > details > summary { pointer-events: none; list-style: none }
  html.js:not(.inline-background) section.background > details > summary::-webkit-details-marker { display: none }
  /* The pane is out of the rule's flow, so a long one adds no room between rules: it stays at the top of
     the rule's column, below the banners and the rule's line, while the rule is read. */
  html.js:not(.inline-background) .rule > :is(section.background, .no-background) { position: fixed; z-index: 6; left: var(--pane-left); width: var(--pane-width); margin: 0; padding-left: 1rem; box-shadow: none; top: calc(var(--banner, 0px) + var(--rule-line) + .5rem) }
  /* The pane is above the banners of what's coming, which slide under it; as it goes, it's below them. */
  html.js:not(.inline-background) .rule > :is(section.background, .no-background):not(.showing, .full) { z-index: 3 }
  html.js:not(.inline-background) .rule > section.background { border: 0; background: none; padding-left: 0 }
  html.js:not(.inline-background) .rule > section.background > details { margin-left: 1rem; border: 1px solid var(--line); border-radius: 6px; background: var(--code) }
  html.js:not(.inline-background) .rule > section.background .fullscreen { right: .4rem }
  html.js:not(.inline-background) .no-background { display: block; color: var(--muted); font-size: .85rem; font-style: italic; padding-top: .3rem }
  html.js:not(.inline-background) .rule > section.background > details { max-height: calc(100vh - var(--banner, 0px) - var(--rule-line) - 1.5rem) }
  html.js:not(.inline-background) .rule:not(.named) > :is(section.background, .no-background) { top: calc(var(--banner, 0px) + .5rem) }
  html.js:not(.inline-background) .rule:not(.named) > .split { grid-row: 1 / span 3 }
  html.js:not(.inline-background) .rule.named article.scenario h3 { top: calc(var(--banner, 0px) + var(--rule-line)) }
  html.js:not(.inline-background) .rule:not(.named) article.scenario h3 { top: var(--banner, 0px) }
  html.js:not(.inline-background) .rule.named :is(.group, article.scenario) { scroll-margin-top: calc(var(--banner, 0px) + var(--rule-line)) }
  html.js:not(.inline-background) .rule:not(.named) :is(.group, article.scenario) { scroll-margin-top: var(--banner, 0px) }
  html.js:not(.inline-background) .rule > section.background.full { inset: 0; width: auto; padding: 0; background: var(--code) }
  html.js:not(.inline-background) .rule > section.background.full > details { margin: 0; border: 0 }
  html.js:not(.inline-background) .rule > section.background.full > details { max-height: none }
}
.examples { padding-left: 2ch }
/* An Outline's parameters, or the values filled in: like code, but dashed, since they change. */
var { font-style: normal; font-family: var(--mono); font-size: .9em; color: var(--text2); background: var(--code-line); border: 1px dashed var(--var-line); padding: 0 .3em; border-radius: 4px }
code, pre { font-family: ui-monospace, monospace; background: var(--code); border-radius: 3px }
code { padding: 0 .25em; font-size: .85em }
pre { padding: .5rem; overflow: auto }
table { border-collapse: collapse; margin: .3rem 0 }
/* An Examples table scrolls sideways in its box, rather than past the scenario's column. */
.table-scroll { max-width: 100%; overflow-x: auto }
.examples :is(th, td) { white-space: nowrap }
th, td { border: 1px solid var(--line); padding: .1rem .5rem; text-align: left }
.examples [role="grid"] tbody tr { cursor: pointer }
.examples [role="grid"] tbody tr:hover { background: var(--code) }
.examples tbody tr[aria-selected="true"] { background: var(--soft) }
.examples tbody tr:focus-visible { outline: 2px solid var(--accent); outline-offset: -2px }
img { max-width: 100% }

/* The whole spec is one page: a link scrolls to its place. The banner names the subheading being read;
   without the script, the one linked to. */


/* On small screens, the App bar is across the bottom, and the Index or the Settings cover the page, which
   stays where it is beneath, so a link scrolls it to its place even without the script. */
@media (max-width: 64rem) {
  nav[aria-label="App bar"] { left: 0; right: 0; bottom: 0; display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; padding: .3rem; gap: .3rem; border-top: 1px solid var(--line) }
  nav[aria-label="App bar"] .large, nav[aria-label="App bar"] .hide-index, body:has(#screen-index:checked) nav[aria-label="App bar"] .show-index { display: none }
  body:has(#screen-index:checked) nav[aria-label="App bar"] .hide-index { display: flex }
  body:has(#screen-settings:checked) .settings { display: block; inset: 0 0 var(--app-bar-height) }
  body { padding-bottom: var(--app-bar-height) }
  main { --gutter: 1rem }
  nav[aria-label="Index"] { display: none; border-bottom: 0 }
  body:has(#screen-index:checked) nav[aria-label="Index"] { display: block; position: fixed; inset: 0 0 var(--app-bar-height); z-index: 15; overflow: auto }
  html.js .rule > section.background.full { bottom: var(--app-bar-height) }
}
`
