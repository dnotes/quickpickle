import { Given, When, Then, DocString, DataTable, AfterAll, After, Before, BeforeAll, defineParameterType } from 'quickpickle'
import { type PlaywrightWorld, type PlaywrightWorldConfig, type PlaywrightWorldConfigSetting } from '../src/PlaywrightWorld'
import { expect } from '@playwright/test'
import http from 'node:http'
import fs from 'node:fs'

defineParameterType({ name: 'actor', regexp: /other|new|second/ })

// Global server manager to handle server lifecycle across multiple test files
class ServerManager {
  private static instance: ServerManager
  private server: http.Server | null = null
  private port = 8087
  private refCount = 0

  static getInstance(): ServerManager {
    if (!ServerManager.instance) {
      ServerManager.instance = new ServerManager()
    }
    return ServerManager.instance
  }

  async startServer(): Promise<void> {
    this.refCount++

    if (this.server) {
      // Server already running, just increment reference count
      return
    }

    return new Promise((resolve, reject) => {
      this.server = http.createServer((req, res) => {
        res.writeHead(200, { 'Content-Type': 'text/plain' })
        res.end('Hello, world!')
      })

      this.server.listen(this.port, '127.0.0.1', () => {
        console.log(`Test server started on port ${this.port}`)
        resolve()
      })

      this.server.on('error', (err: any) => {
        if (err.code === 'EADDRINUSE') {
          console.warn(`Port ${this.port} already in use, assuming server is already running`)
          this.server = null // Mark as not managed by us
          resolve()
        } else {
          reject(err)
        }
      })
    })
  }

  async stopServer(): Promise<void> {
    this.refCount--

    if (this.refCount > 0 || !this.server) {
      // Still have references or server not managed by us
      return
    }

    return new Promise((resolve) => {
      this.server!.close(() => {
        console.log('Test server stopped')
        this.server = null
        resolve()
      })
    })
  }

  getPort(): number {
    return this.port
  }
}

const serverManager = ServerManager.getInstance()

Given('the following world config:', async (world:PlaywrightWorld, rawConf:DocString|DataTable) => {
  let config:PlaywrightWorldConfigSetting
  if (rawConf instanceof DataTable)
    config = rawConf.rowsHash()
  else config = rawConf?.data ?? {}
  await world.reset(config)
})

// Launch and context options
Then('navigator.userAgent should contain {string}', async (world:PlaywrightWorld, expected:string) => {
  expect(await world.page.evaluate(() => navigator.userAgent)).toContain(expected)
})
Then('navigator.userAgent should not/NOT contain {string}', async (world:PlaywrightWorld, expected:string) => {
  expect(await world.page.evaluate(() => navigator.userAgent)).not.toContain(expected)
})
Then('the {string} permission should be {string}', async (world:PlaywrightWorld, name:string, state:string) => {
  expect(await world.page.evaluate((name) => navigator.permissions.query({ name: name as PermissionName }).then(p => p.state), name)).toBe(state)
})
Given('the browser is launched with Playwright\'s chromium executablePath', async (world:PlaywrightWorld) => {
  const { chromium } = await import('playwright')
  await world.reset({ launchOptions: { executablePath: chromium.executablePath() } })
  expect(world.launchOptions.executablePath).toBe(chromium.executablePath())
})
When('I load a page whose script adds text', async (world:PlaywrightWorld) => {
  await world.page.setContent('<main><p id="js">JavaScript did not run</p><script>document.getElementById("js").textContent = "This text was added by JavaScript"</script></main>')
})
Then('the browser should be connected', async (world:PlaywrightWorld) => {
  expect(world.browser.isConnected()).toBe(true)
})

// No-browser scenarios and world.request
Given('a scenario test server is running', async (world:PlaywrightWorld) => {
  // A server per scenario, on a random port, so parallel feature files can't stop it
  const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain' })
    res.end('Hello, world!')
  })
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
  world.data.server = server
  world.worldConfig.host = 'http://127.0.0.1'
  world.worldConfig.port = (server.address() as any).port
})
After(async (world:PlaywrightWorld) => {
  if (world.data.server) await new Promise(resolve => world.data.server.close(resolve))
})
When('I request {string}', async (world:PlaywrightWorld, path:string) => {
  world.data.response = await world.request.get(new URL(path, world.baseUrl).toString())
})
Then('the response status should be {int}', async (world:PlaywrightWorld, status:number) => {
  expect(world.data.response.status()).toBe(status)
})
Then('the response text should contain {string}', async (world:PlaywrightWorld, text:string) => {
  expect(await world.data.response.text()).toContain(text)
})
Then('no browser should have been launched', async (world:PlaywrightWorld) => {
  expect(world._browser).toBeUndefined()
  expect([...world.identities.values()].some(identity => identity.context)).toBe(false)
})
Then('world.request should use the browser context', async (world:PlaywrightWorld) => {
  expect(world.request).toBe(world.browserContext.request)
})

// Network
Given('the API at {string} returns status {int}', async (world:PlaywrightWorld, url:string, status:number) => {
  await world.page.route(url, route => route.fulfill({ status, body: '[]', headers: { 'access-control-allow-origin': '*' } }))
})

Then('waiting for a POST request to {string} should fail within {int}ms with {string}', async (world:PlaywrightWorld, url:string, ms:number, expected:string) => {
  await world.waitForRequest(url) // let the GET land first, so it is listed
  let start = Date.now()
  let error:any
  try { await world.waitForRequest(url, { method: 'POST' }) } catch(e) { error = e }
  expect(error?.message).toContain(expected)
  expect(Date.now() - start).toBeLessThan(ms)
})

// Regions
const pngSize = (png:Buffer) => ({ width: png.readUInt32BE(16), height: png.readUInt32BE(20) })
Then('a screenshot of world.page should be smaller than one of the full page', async (world:PlaywrightWorld) => {
  let region = pngSize(await world.page.screenshot())
  let full = pngSize(await world.fullPage.screenshot())
  expect(region.height).toBeLessThan(full.height)
})
Then('world.page should still work with Playwright\'s page assertions', async (world:PlaywrightWorld) => {
  await world.expect(world.page).toHaveURL(/regions\.html/)
  await world.expect(world.page).toHaveTitle('Regions')
})
Then('world.fullPage should find {string}', async (world:PlaywrightWorld, text:string) => {
  expect(await world.fullPage.getByText(text).count()).toBeGreaterThan(0)
})

// Console warnings
Given('console warnings are captured', async (world:PlaywrightWorld) => {
  world.data.warnings = []
  world.data.originalWarn = console.warn
  console.warn = (...args:any[]) => { world.data.warnings.push(args.join(' ')) }
})
Then('a console warning should contain {string}', async (world:PlaywrightWorld, expected:string) => {
  expect(world.data.warnings.join('\n')).toContain(expected)
})
After(async (world:PlaywrightWorld) => {
  if (world.data.originalWarn) console.warn = world.data.originalWarn
})

// IndexedDB
Given('(there is )a(n) (indexed)db record for {string} with value {string}', async (world:PlaywrightWorld, key:string, value:string) => {
  await world.page.evaluate(async ([key, value]) => {
    return new Promise<void>((resolve, reject) => {
      const request = indexedDB.open('testing', 1);

      // Initialize database schema if needed
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBRequest).result;
        if (!db.objectStoreNames.contains('testing')) {
          db.createObjectStore('testing', { keyPath: 'key' });
        }
      };

      request.onsuccess = (event) => {
        const db = (event.target as IDBRequest).result;
        const transaction = db.transaction('testing', 'readwrite');
        const store = transaction.objectStore('testing');
        const putRequest = store.put({ key, value });

        putRequest.onsuccess = () => {
          db.close();
          resolve();
        };

        putRequest.onerror = () => {
          db.close();
          reject(new Error('Failed to store record'));
        };
      };

      request.onerror = (event) => {
        reject(new Error('Error opening database: ' + ((event.target as IDBRequest)?.error?.message ?? 'unknown error')));
      };
    });
  }, [key, value]);
})
Then('the (indexed)db record for {string} should be {string}', async (world:PlaywrightWorld, key:string, value:string) => {
  const result = await world.page.evaluate(async ([key]) => {
    return new Promise<any>((resolve, reject) => {
      const request = indexedDB.open('testing', 1);

      // Initialize database schema if needed (in case this runs without Given step)
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBRequest).result;
        if (!db.objectStoreNames.contains('testing')) {
          db.createObjectStore('testing', { keyPath: 'key' });
        }
      };

      request.onsuccess = (event) => {
        const db = (event.target as IDBRequest).result;
        const transaction = db.transaction('testing', 'readonly');
        const store = transaction.objectStore('testing');
        const getRequest = store.get(key);

        getRequest.onsuccess = () => {
          db.close();
          resolve(getRequest.result);
        };

        getRequest.onerror = () => {
          db.close();
          reject(new Error('Failed to get record'));
        };
      };

      request.onerror = (event) => {
        reject(new Error('Error opening database: ' + ((event.target as IDBRequest)?.error?.message ?? 'unknown error')));
      };
    });
  }, [key]);

  expect(result).toEqual({ key, value });
})

// Errors
Then('error {int} should contain {string}', async (world, idx, expected) => {
  await expect(world.info.errors[idx-1].message).toContain(expected)
})
Then('error {int} should not/NOT contain {string}', async (world, idx, expected) => {
  await expect(world.info.errors[idx-1].message).not.toContain(expected)
})
Then('error {int} should have the Playwright error as its cause', async (world, idx) => {
  let cause = world.info.errors[idx-1].cause
  expect(cause).toBeInstanceOf(Error)
  expect(cause.message).toMatch(/expect\(.*\)/)
})
Then('clear error {int}', async (world, idx) => {
  world.info.errors.splice(idx-1, 1)
})
Then('clear {int} error(s)', async (world, idx) => {
  world.info.errors.splice(0, idx)
})

// Screenshots
Then('the screenshot {string} should exist(--delete it)', async function (world:PlaywrightWorld, filepath:string) {
  let fullpath = world.fullPath(`${world.screenshotDir}/${filepath}`)
  await expect(fs.existsSync(fullpath)).toBeTruthy();
  if (world.info.step?.match(/--delete it$/)) fs.unlinkSync(fullpath)
})
Then('the screenshot {string} should not exist', async function (world:PlaywrightWorld, filepath:string) {
  let fullpath = world.fullPath(`${world.screenshotDir}/${filepath}`)
  await expect(fs.existsSync(fullpath)).toBeFalsy();
})

// Network
Given('the network latency is {int}ms', async function (world:PlaywrightWorld, latency:number) {
  // Create a CDP Session
  const client = await world.page.context().newCDPSession(world.page);
  await client.send('Network.emulateNetworkConditions', {
    offline: false,
    downloadThroughput: (15 * 1024 * 1024) / 8,   // 15 Mbps to byte/s
    uploadThroughput: (3 * 1024 * 1024) / 8,      // 3 Mbps to byte/s
    latency,
  });
});

// Identities
Then('I should (still )be {string}', async function (world:PlaywrightWorld, identity:string) {
  expect(world.identity).toBe(identity)
})

Then(`the browser for {string} should (still )be {string}`, async function (world:PlaywrightWorld, userIdentity:string, browserIdentity:string) {
  expect(world.pageFor(userIdentity)).toBe(world.identities.get(browserIdentity)!.page)
})

When('I am using a nonexistent browser', async function (world:PlaywrightWorld) {
  world.identities.get(world.identity)!.usingBrowser = 'nonexistent'
})

// Browser size
Then(`the browser size should be {int} x {int}`, async function (world:PlaywrightWorld, width:number, height:number) {
  expect(world.page.viewportSize()).toEqual({ width, height })
})


// Hooks
BeforeAll(async () => {
  await serverManager.startServer()
})

Before('@webserver', async (world:PlaywrightWorld) => {
  world.worldConfig.host = 'http://127.0.0.1'
  world.worldConfig.port = serverManager.getPort()
})

AfterAll(async () => {
  await serverManager.stopServer()
})

After('@screenshot', async (world:PlaywrightWorld) => {
  await world.screenshot()
})
Then('there should be no console warnings', async (world:PlaywrightWorld) => {
  expect(world.data.warnings).toEqual([])
})

Then('the identity {string} should be {string}', async function (world:PlaywrightWorld, written:string, name:string) {
  await world.setIdentity(written)
  expect(world.identity).toBe(name)
  world.identity = written
  expect(world.identity).toBe(name)
  expect(world.pageFor(written)).toBe(world.pageFor(name))
  expect([...world.identities.keys()]).toEqual(['default', name])
})

Then('{actor} meet(s) {actor} as {string} with {string}', async function (world:PlaywrightWorld, other:string, runsAs:string, expected:string) {
  expect(world.identity).toBe(runsAs)
  expect(other).toBe(expected)
})
Then('the identity should be {string}', async function (world:PlaywrightWorld, name:string) {
  expect(world.identity).toBe(name)
})
