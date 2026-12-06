import { Given, Then } from 'quickpickle'
// This setup file runs BEFORE the one that defines {fruit}
Given('I pick a {fruit}', (world, fruit) => { world.fruit = fruit })
Then('the fruit should be {string}', (world, expected) => { if (world.fruit !== expected) throw new Error(`got ${world.fruit}`) })
