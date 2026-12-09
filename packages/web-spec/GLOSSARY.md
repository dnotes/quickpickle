# Glossary

Generated from `spec/` by `pnpm glossary`. Do not edit by hand.

## Nouns

| Term | Meaning | Examples |
|---|---|---|
| [Accessible Name](spec/nouns/accessible-name.feature.md) | An element's **accessible name** is what assistive technology calls it, and it's how `{string} {word}` finds most elements. Visible text works too, because that's what most people would say. | 19 |
| [Alert](spec/nouns/alert.feature.md) | An **alert** is an important message that appears without moving focus, like a toast. An **alertdialog** is one that needs an answer. The browser's own `alert()` is a different thing: see Browser Dialog. | 6 |
| [Article](spec/nouns/article.feature.md) | An **article** is a self-contained piece of a page, like a blog post or a comment. | 8 |
| [Banner](spec/nouns/banner.feature.md) | A **banner** is the header across the top of a page, usually with the logo and main links. | 9 |
| [Browser](spec/nouns/browser.feature.md) | The **browser** is what shows the page. It can be asked what it is, and how big its window should be. | 8 |
| [Browser Context](spec/nouns/browser-context.feature.md) | A **browser context** is the separate browser that an actor in a scenario uses: a person, a role or a device. Each has its own cookies, storage, tabs, dialogs and downloads, but they all share the clipboard, because in Chromium the clipboard isn't separate. `I` and `the user` mean the current actor, and only `I am` changes who that is. | 113 |
| [Browser Dialog](spec/nouns/browser-dialog.feature.md) | A **browser dialog** is a window the browser draws itself, which stops the page until a user answers it. A dialog built into the page is an ordinary element: see Dialog. | 24 |
| [Browser Tab](spec/nouns/browser-tab.feature.md) | A **browser tab** is one of the pages a browser has open. A pop-up counts as one. A tab inside a page is an ordinary element: see Tab. | 16 |
| [Button](spec/nouns/button.feature.md) | A **button** is an element a user activates to perform an action, as opposed to a link, which takes them somewhere. | 21 |
| [Cell](spec/nouns/cell.feature.md) | A **cell** is one box in a table. A **columnheader** or **rowheader** is one that labels its column or row, and a **gridcell** is one in an interactive grid. | 6 |
| [Checkbox](spec/nouns/checkbox.feature.md) | A **checkbox** is a control a user can turn on and off, independently of any others. | 19 |
| [Combobox](spec/nouns/combobox.feature.md) | A **combobox** is a control that shows one value and lets a user pick another from a list, which most people call a dropdown. | 13 |
| [Complementary](spec/nouns/complementary.feature.md) | **Complementary** content supports the main content but stands alone, like a sidebar. | 8 |
| [Contentinfo](spec/nouns/contentinfo.feature.md) | **Contentinfo** is the footer across the bottom of a page, with things like copyright and contact details. | 9 |
| [Dialog](spec/nouns/dialog.feature.md) | A **dialog** is a window inside a page that asks for a user's attention, as opposed to a browser dialog, which the browser draws. | 16 |
| [Download](spec/nouns/download.feature.md) | A **download** is a file the browser saves instead of showing. Steps can check that one happened and what it contains, by the name the file was saved under. | 9 |
| [Element](spec/nouns/element.feature.md) | The word **element** means that the string is a CSS selector, for the cases that absolutely require one, because sites aren't always built to the standards testers would wish. | 14 |
| [Feed](spec/nouns/feed.feature.md) | A **feed** is a list of articles that loads more as a user scrolls. | 2 |
| [Figure](spec/nouns/figure.feature.md) | A **figure** is an image, diagram or similar, usually with a caption. | 3 |
| [Form](spec/nouns/form.feature.md) | A **form** is a set of controls a user fills in and submits. | 10 |
| [Grid](spec/nouns/grid.feature.md) | A **grid** is a table a user can move around with the keyboard, like a spreadsheet. | 3 |
| [Group](spec/nouns/group.feature.md) | A **group** is a set of related controls, usually drawn with a border and a caption. | 4 |
| [Heading](spec/nouns/heading.feature.md) | A **heading** is the title of a section of a page. | 15 |
| [Iframe](spec/nouns/iframe.feature.md) | An **iframe** is another page embedded inside a page. The word has no ARIA role, so it finds a frame by its title, and steps then look inside by treating it as a region. | 12 |
| [Image](spec/nouns/image.feature.md) | An **image** is a picture on a page. ARIA calls this `img`, and both words work. | 5 |
| [Input](spec/nouns/input.feature.md) | The word **input** means any form control, found by its label or placeholder, so nobody has to know what ARIA calls it. | 12 |
| [Link](spec/nouns/link.feature.md) | A **link** is an element that takes a user somewhere, as opposed to a button, which performs an action. | 19 |
| [List](spec/nouns/list.feature.md) | A **list** is a set of related items, and each one is a **listitem**. | 9 |
| [Listbox](spec/nouns/listbox.feature.md) | A **listbox** is a list that stays on the page, showing its options, as opposed to a combobox, which opens a list. Each entry in it is an **option**. | 12 |
| [Main](spec/nouns/main.feature.md) | The **main** landmark holds a page's main content. | 8 |
| [Media](spec/nouns/media.feature.md) | **Video** and **audio** have no ARIA role, so these two words find the elements directly, by their label or title. | 11 |
| [Menu](spec/nouns/menu.feature.md) | A **menu** is a list of commands that opens from a button. A **menubar** is one that stays on screen. Each entry is a **menuitem**. | 6 |
| [Meter](spec/nouns/meter.feature.md) | A **meter** shows a measurement within a known range, like disk space used. | 5 |
| [Navigation](spec/nouns/navigation.feature.md) | A **navigation** is a set of links for moving around a site or page. | 8 |
| [Network](spec/nouns/network.feature.md) | The **network** can be online, offline or slow. It belongs to the browser, so it's set from outside the page. `slow` adds at least half a second to every request. | 12 |
| [Network Request](spec/nouns/network-request.feature.md) | A **network request** is a page asking a server for something. Steps can check which requests were made and how they were answered. A URL can be a glob or any part of the address. | 28 |
| [Page](spec/nouns/page.feature.md) | The **page** is the document being shown. Its address, its title and its meta tags aren't elements a user can point to, so they have their own steps. | 24 |
| [Paragraph](spec/nouns/paragraph.feature.md) | A **paragraph** is a block of text. | 3 |
| [Progressbar](spec/nouns/progressbar.feature.md) | A **progressbar** shows how far along a task is. | 5 |
| [Radio](spec/nouns/radio.feature.md) | A **radio** is one choice in a set where only one can be chosen at a time. A set of them is a **radiogroup**. | 10 |
| [Region](spec/nouns/region.feature.md) | A **region** is a section of a page that matters enough to have a name. | 9 |
| [Row](spec/nouns/row.feature.md) | A **row** is a line of cells in a table. A **rowgroup** is a set of rows, like the table's head or body. | 5 |
| [Scrollbar](spec/nouns/scrollbar.feature.md) | A **scrollbar** here means a custom one with the ARIA role. The browser's own scrollbars aren't elements, so `I scroll` is how to use those. | 2 |
| [Search](spec/nouns/search.feature.md) | A **search** landmark holds a site's search controls. See Textbox for the `searchbox` itself. | 8 |
| [Separator](spec/nouns/separator.feature.md) | A **separator** is a line between sections. One that can be focused and moved is a **window splitter**. | 3 |
| [Slider](spec/nouns/slider.feature.md) | A **slider** lets a user pick a value from a range by moving a handle along a track. | 8 |
| [Spinbutton](spec/nouns/spinbutton.feature.md) | A **spinbutton** is a field for a number, usually with small arrows beside it. The word `input` finds one too, for anyone who'd rather not call it that. | 8 |
| [Status](spec/nouns/status.feature.md) | A **status** is a message that updates quietly, like "Saved". A **log** is a running list of them, and a **timer** counts time. | 5 |
| [Switch](spec/nouns/switch.feature.md) | A **switch** is a control that is on or off, and takes effect straight away, like a light switch. | 7 |
| [Tab](spec/nouns/tab.feature.md) | A **tab** is one of a set of labels in a page, each showing its own **tabpanel**, and the set is a **tablist**. A browser's own tabs are different: see Browser Tab. | 3 |
| [Table](spec/nouns/table.feature.md) | A **table** shows information in rows and columns. | 7 |
| [Textbox](spec/nouns/textbox.feature.md) | A **textbox** is a field a user can type free text into. | 25 |
| [Toolbar](spec/nouns/toolbar.feature.md) | A **toolbar** is a group of controls used together, like the formatting buttons above a text editor. | 2 |
| [Tooltip](spec/nouns/tooltip.feature.md) | A **tooltip** is a small description that appears when a user hovers over or focuses an element. | 3 |
| [Tree](spec/nouns/tree.feature.md) | A **tree** is a list whose items can open to show more items, like folders. Each one is a **treeitem**, and a **treegrid** is a tree with columns. | 4 |

## Verbs

| Term | Meaning | Examples |
|---|---|---|
| [Check](spec/verbs/check.feature.md) | To **check** a control is to turn it on, and to **uncheck** it is to turn it off. Doing either to a control that's already that way changes nothing. | 9 |
| [Clear](spec/verbs/clear.feature.md) | To **clear** a field is to remove everything in it. | 7 |
| [Click](spec/verbs/click.feature.md) | To **click** is to press and release a pointer button on an element. | 16 |
| [Compare](spec/verbs/compare.feature.md) | Comparing checks an element's value or text: `be` means all of it, and `contain`, `start with` and `end with` mean part of it. Form controls compare their value, and everything else its text. | 54 |
| [Copy](spec/verbs/copy.feature.md) | To **copy**, **cut** or **paste** is to move text through the clipboard, as a user would with the keyboard. | 13 |
| [Drag](spec/verbs/drag.feature.md) | To **drag** something is to pick it up and move it, still holding it. To **drop** it is to do the same and let go. To drop something, you have to actually drop it. | 28 |
| [Enter](spec/verbs/enter.feature.md) | To **enter** a value is to give a form control that value, whatever kind of control it is. `select` and `choose` are the same step, because the intended action is clear either way. | 29 |
| [Focus](spec/verbs/focus.feature.md) | To **focus** an element is to make it the one that receives keyboard input. To **blur** it is to take that away. | 10 |
| [Go](spec/verbs/go.feature.md) | To **go** somewhere is to load a page by its address, as if typing it into the browser. `I reload the page` and `I load the "x" file` are the other ways to load one. | 12 |
| [Hover](spec/verbs/hover.feature.md) | To **hover over** an element is to move the mouse onto it without clicking. For now, the spec assumes everything has a mouse. | 8 |
| [Look](spec/verbs/look.feature.md) | `I look at` an element limits the steps that follow to what's inside it, until `I look at the full page`. | 8 |
| [Play](spec/verbs/play.feature.md) | To **play** or **pause** is to start or stop media, and to **mute** or **unmute** is to turn its sound off or on. These work on the media itself, because the controls a browser draws for it aren't elements a step can click. | 10 |
| [Press](spec/verbs/press.feature.md) | To **press** is to press and release keys on the keyboard, by name. | 8 |
| [Screenshot](spec/verbs/screenshot.feature.md) | To **take a screenshot** is to save a picture of the page or an element. Comparing one with an earlier one finds visual changes. Where screenshots are saved is up to the library. | 9 |
| [Scroll](spec/verbs/scroll.feature.md) | To **scroll** is to move the page with the mouse wheel, by a distance or to an element. | 15 |
| [See](spec/verbs/see.feature.md) | To **see** something is to find it displayed on the page. `I should see "x"` is an exact duplicate of `"x" should be on the page`, kept because it's so familiar. | 21 |
| [Several Elements](spec/verbs/several-elements.feature.md) | A sentence can match **several elements**. What happens depends on what it's for: asking whether there are any, asking about or doing something to one of them, or saying where to look. `a`, `an` and `the` make no difference. | 51 |
| [Should](spec/verbs/should.feature.md) | `should` and `should not` are exact opposites, whatever follows them, so a step that always passed for one of them wouldn't be doing half its job. The examples here each show one sentence working and its opposite failing. | 152 |
| [Type](spec/verbs/type.feature.md) | To **type** is to send keystrokes one at a time, as a person would. Use it to test what happens on each key. To just give a field a value, use `I enter`. | 9 |
| [Upload](spec/verbs/upload.feature.md) | To **upload** is to choose a file for a file input. The path is relative to where the tests run. | 4 |
| [Wait](spec/verbs/wait.feature.md) | To **wait** is to hold off until something is true. Most steps already wait a little, so this is for things that take longer, or for saying plainly what a scenario depends on. | 17 |

## Properties

| Term | Meaning | Examples |
|---|---|---|
| [Busy](spec/properties/busy.feature.md) | **Busy** means an element is still updating, so what it shows may not be final. | 5 |
| [Checked](spec/properties/checked.feature.md) | **Checked** means ticked or switched on, and **unchecked** means off. **Indeterminate** means neither, like a "select all" box when only some are selected. | 17 |
| [Clickable](spec/properties/clickable.feature.md) | **Clickable** means a user could click it right now: it's visible, enabled and not covered by anything else. | 7 |
| [Current](spec/properties/current.feature.md) | **Current** means this is the current item in a set, like the nav link for the page you're on. | 6 |
| [Disabled](spec/properties/disabled.feature.md) | **Disabled** means an element is shown, but can't be used. Its opposite is *enabled*. | 11 |
| [Empty](spec/properties/empty.feature.md) | **Empty** means a field has no value, or an element has no content. | 5 |
| [Expanded](spec/properties/expanded.feature.md) | **Expanded** means a control is showing the content it controls, and **collapsed** means it isn't. | 5 |
| [Focused](spec/properties/focused.feature.md) | **Focused** means this is the element that receives keyboard input. **Unfocused** means it isn't. | 6 |
| [In The Viewport](spec/properties/in-the-viewport.feature.md) | **In the viewport** means at least part of an element is on the visible part of the page, and **out of the viewport** means none of it is. | 5 |
| [Invalid](spec/properties/invalid.feature.md) | **Invalid** means a field's current value fails validation, and **valid** means it passes. | 12 |
| [Modal](spec/properties/modal.feature.md) | **Modal** means a dialog blocks the rest of the page until it's dealt with. | 4 |
| [Muted](spec/properties/muted.feature.md) | **Muted** means media's sound is off, whatever its volume, and **unmuted** means it's on. | 6 |
| [Open](spec/properties/open.feature.md) | **Open** means an element that can open is showing its contents, and **closed** means it isn't. It applies to `<details>`, `<dialog>` and popovers. Menus and disclosures built with ARIA use `expanded`. | 10 |
| [Playing](spec/properties/playing.feature.md) | **Playing** means media is playing right now. **Paused** means it isn't, and **ended** means it has played to the end. | 12 |
| [Pressed](spec/properties/pressed.feature.md) | **Pressed** means a toggle button is on, like a Bold button. **Unpressed** means it's off. | 5 |
| [Readonly](spec/properties/readonly.feature.md) | **Readonly** means a field can be seen and focused, but not changed. **Editable** means it can be changed. | 8 |
| [Required](spec/properties/required.feature.md) | **Required** means a field must be filled in before a form can be submitted, and **optional** means it needn't be. | 7 |
| [Selected](spec/properties/selected.feature.md) | **Selected** means this is a current choice in a set, and **unselected** means it isn't. | 5 |
| [Visible](spec/properties/visible.feature.md) | **Visible** means displayed on the page, and **hidden** means not. They are exact opposites, so something that doesn't exist at all is hidden. | 19 |
