// Type-level test: a subclass can override locatorsFor, to give an app's own names to parts of its screen.
// Checked by `pnpm test:types` (tsc --noEmit).
import { PlaywrightWorld, type Locator, type Page } from '../../src/PlaywrightWorld'

export class AppWorld extends PlaywrightWorld {
  protected locatorsFor(el:Locator|Page, identifier:string, word:string, includeHidden:boolean) {
    if (word === 'pane' && identifier === 'Sidebar') { const sidebar = el.locator('aside'); return { partial: sidebar, exact: sidebar } }
    return super.locatorsFor(el, identifier, word, includeHidden)
  }
}
