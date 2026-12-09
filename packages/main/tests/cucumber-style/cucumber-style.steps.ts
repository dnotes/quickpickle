import { Given, Then, Before, withStepStyle, DataTable } from 'quickpickle'

// Cucumber-style steps: `this` is the world, and the arguments are only the parameters
Before(function (this:any) { this.hookRanWithThis = true })

Given('I have {int} cucumbers', function (this:any, n:number) {
  this.cucumbers = n
})
Given('the following cucumbers:', function (this:any, table:DataTable) {
  this.cucumbers = table.rows().length
})
Then('I should have {int} cucumbers', function (this:any, n:number) {
  if (this.cucumbers !== n) throw new Error(`expected ${n} cucumbers, got ${this.cucumbers} (arguments: ${arguments.length})`)
})
Then('the Before hook ran with `this`', function (this:any) {
  if (this.hookRanWithThis !== true) throw new Error('the hook did not get `this`')
})

// Steps that never touch `this`: in plain JS, or as arrow functions, there is nothing before the parameters
Then('{int} plus {int} is {int}', (...args:any[]) => {
  if (args.length !== 3) throw new Error(`expected only the 3 parameters, got ${args.length} arguments`)
  const [a, b, sum] = args
  if (a + b !== sum) throw new Error(`${a} + ${b} is not ${sum}`)
})
Then('the word {string} has {int} letters', function (word:string, letters:number) {
  if (arguments.length !== 2) throw new Error(`expected only the 2 parameters, got ${arguments.length} arguments`)
  if (word.length !== letters) throw new Error(`"${word}" does not have ${letters} letters`)
})
Then('this table has {int} rows:', (rows:number, table:DataTable) => {
  if (!(table instanceof DataTable)) throw new Error('the data table is not the last argument')
  if (table.raw().length !== rows) throw new Error(`expected ${rows} rows, got ${table.raw().length}`)
})

// A step library pins its definitions to the world-first style, whatever the project's setting
const library = withStepStyle('world')
library.Then('a library step gets the world as its first argument, and {int}', (world:any, n:number) => {
  if (typeof world !== 'object' || world.cucumbers !== 5) throw new Error('the first argument is not the world')
  if (n !== 5) throw new Error(`expected 5, got ${n}`)
})
