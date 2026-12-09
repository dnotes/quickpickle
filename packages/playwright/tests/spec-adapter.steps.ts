// What @quickpickle/playwright needs to run @quickpickle/web-spec. See packages/web-spec/README.md.
import { Given, defineParameterType } from 'quickpickle'
import type { PlaywrightWorld } from '../src/PlaywrightWorld'

const address = 'https://spec.test/'

/** A silent mono WAV file, for media examples. */
function sound(seconds:number) {
  const rate = 8000, size = Math.floor(seconds * rate), wav = Buffer.alloc(44 + size, 128)
  wav.write('RIFF', 0); wav.writeUInt32LE(36 + size, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16)
  wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22); wav.writeUInt32LE(rate, 24); wav.writeUInt32LE(rate, 28)
  wav.writeUInt16LE(1, 32); wav.writeUInt16LE(8, 34); wav.write('data', 36); wav.writeUInt32LE(size, 40)
  return wav
}

/** The names the spec's examples use, besides "I" and "the user". */
defineParameterType({ name: 'actor', regexp: /Alice|Bob|(?:a|an|the) laptop|(?:a|an|the) admin/ })

/** Serves the page from an address that doesn't exist, because some features aren't available on about:blank. In every browser. */
Given('the page contains:', async function (world:PlaywrightWorld, html) {
  const serve = async ({ context }:any) => {
    await context.unroute(`${address}**`)
    await context.route(`${address}**`, (route:any) => {
      const path = new URL(route.request().url()).pathname
      if (path === '/short.wav') return route.fulfill({ contentType: 'audio/wav', body: sound(0.3) })
      if (path === '/long.wav') return route.fulfill({ contentType: 'audio/wav', body: sound(30) })
      if (path === '/never') return // never answers, so the request never finishes
      const status = path.match(/^\/status\/(\d+)$/)
      if (status) return route.fulfill({ status: Number(status[1]), body: '' })
      return route.fulfill({ contentType: 'text/html', body: html.toString() })
    })
  }
  await world.forEveryIdentity(serve)
  for (const { page } of world.identities.values()) await page.goto(address)
})

/**
 * Catches steps the library doesn't have, so that the results can be trusted.
 *
 * An example tagged @fails passes on any error, so throwing here would make a missing step look like
 * the correct failure. Doing nothing instead means the example doesn't fail, which Vitest reports.
 */
Given(/^.*$/, async function (world:PlaywrightWorld) {
  if (world.info.tags.includes('@fails')) return
  throw new Error(`Not implemented yet: ${world.info.step}`)
}, -1000)
