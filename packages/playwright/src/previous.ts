import { withStepStyle } from "quickpickle";
import type { PlaywrightWorld } from "./PlaywrightWorld.js";

// Always called world-first, whatever the project's stepStyle
const { Given } = withStepStyle('world')

const warned = new Set<string>()

/**
 * Defines a deprecated step, which warns with its replacement the first time it runs. It's below the
 * standard steps, at -10, so a sentence that has a standard step always runs that one.
 * @param replacement An example of what to write instead
 */
export function previous(expression:string, replacement:string, f:(world:any, ...args:any[]) => any, priority:number = -20) {
  Given(expression, async function (world:PlaywrightWorld, ...args:any[]) {
    if (!warned.has(expression)) {
      warned.add(expression)
      console.warn(`Deprecated step: "${world.info.step}". Use: ${replacement}. See "Migrating to 2.0" in the @quickpickle/playwright README.`)
    }
    return f(world, ...args)
  }, priority)
}
