import { readFileSync } from 'node:fs'
import { relative } from 'node:path'
import { checkPatterns, lint, loadGrammar, specFiles, root } from './lib.js'

const grammar = loadGrammar()
const files = specFiles()
const errors = files.flatMap((file) => lint(readFileSync(file, 'utf8'), grammar, file))

const untested = checkPatterns(files.map((file) => readFileSync(file, 'utf8')), grammar)

for (const { file, line, message } of errors) console.error(`${relative(root, file)}:${line}  ${message}`)
for (const message of untested) console.error(message)
const problems = errors.length + untested.length
console.log(`${files.length} entries, ${grammar.patterns.length} patterns, ${problems} problems`)
if (problems) process.exit(1)
