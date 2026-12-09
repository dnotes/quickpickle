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

// A step library pins its definitions to the world-first style, whatever the project's setting
const library = withStepStyle('world')
library.Then('a library step gets the world as its first argument, and {int}', (world:any, n:number) => {
  if (typeof world !== 'object' || world.cucumbers !== 5) throw new Error('the first argument is not the world')
  if (n !== 5) throw new Error(`expected 5, got ${n}`)
})
