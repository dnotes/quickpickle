import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { checkCoverage, readDecisions, renderCoverage, root, universe } from './lib.js'

const groups = universe()
const decisions = readDecisions()
const problems = checkCoverage({ groups, decisions })

writeFileSync(join(root, 'COVERAGE.md'), renderCoverage({ groups, decisions }))

const statuses = ['covered', 'planned', 'later', 'excluded']
for (const { title, keys } of Object.values(groups)) {
  const counts = statuses.map((s) => `${String(keys.filter((k) => decisions[k]?.status === s).length).padStart(4)} ${s}`).join('  ')
  console.log(`${title.padEnd(36)}${counts}`)
}
for (const problem of problems) console.error(problem)
console.log(`${problems.length} problems`)
if (problems.length) process.exit(1)
