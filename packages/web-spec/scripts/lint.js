import { readFileSync } from 'node:fs'
import { relative } from 'node:path'
import { lint, loadGrammar, specFiles, root } from './lib.js'

const grammar = loadGrammar()
const files = specFiles()
const errors = files.flatMap((file) => lint(readFileSync(file, 'utf8'), grammar, file))

for (const { file, line, message } of errors) console.error(`${relative(root, file)}:${line}  ${message}`)
console.log(`${files.length} entries, ${grammar.patterns.length} patterns, ${errors.length} problems`)
if (errors.length) process.exit(1)
