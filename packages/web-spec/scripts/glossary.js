import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { renderGlossary, root } from './lib.js'

writeFileSync(join(root, 'GLOSSARY.md'), renderGlossary())
