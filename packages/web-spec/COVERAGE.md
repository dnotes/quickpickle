# Coverage

Generated from `coverage/` by `pnpm coverage`. Do not edit by hand.

| Source | Items | Covered | Planned | Later | Excluded |
|---|---|---|---|---|---|
| ARIA roles | 83 | 61 | 0 | 0 | 22 |
| ARIA states and properties | 51 | 22 | 0 | 6 | 23 |
| DOM events | 168 | 82 | 0 | 30 | 56 |
| HTML elements | 113 | 63 | 0 | 1 | 49 |
| ARIA Authoring Practices patterns | 30 | 26 | 0 | 4 | 0 |
| Grammar: properties | 35 | 35 | 0 | 0 | 0 |
| Grammar: verbs | 35 | 35 | 0 | 0 | 0 |
| Grammar: other words | 31 | 31 | 0 | 0 | 0 |
| **Total** | **546** | **355** | **0** | **41** | **150** |

## Where the lists come from

| Source | From | What's kept |
|---|---|---|
| ARIA roles | aria-query@5.3.2 | Every role except abstract roles, which authors are not meant to use, and the doc- and graphics- modules. |
| ARIA states and properties | aria-query@5.3.2 | Every ARIA state and property. |
| DOM events | @webref/events@1.30.0 | Events that a window, document or element can receive. Others, such as Bluetooth and service workers, can never happen in a page's UI. |
| HTML elements | @webref/elements@2.9.2 | Every HTML element that is not obsolete. |
| ARIA Authoring Practices patterns | w3c/aria-practices, 2026-12-07 | Every pattern in the WAI-ARIA Authoring Practices. |

## Judgement calls

None at the moment.

## Planned entries (0)

| Entry | Covers |
|---|---|

## Later

| Issue | Covers |
|---|---|
| #434196 | `event:devicemotion`, `event:deviceorientation`, `event:deviceorientationabsolute`, `event:orientationchange`, `event:touchcancel`, `event:touchend`, `event:touchmove`, `event:touchstart` |
| #437150 | `aria:aria-describedby`, `aria:aria-description`, `aria:aria-details`, `aria:aria-level`, `aria:aria-roledescription` |
| #437260 | `event:storage` |
| #439932 | `aria:aria-sort`, `element:track`, `event:addtrack`, `event:cuechange`, `event:enter`, `event:exit`, `event:ratechange`, `event:removetrack`, `event:seeked`, `event:seeking`, `event:track` |
| #442110 | `event:error`, `event:rejectionhandled`, `event:securitypolicyviolation`, `event:unhandledrejection` |
| #442193 | `event:afterprint`, `event:beforeprint`, `event:enterpictureinpicture`, `event:fullscreenchange`, `event:fullscreenerror`, `event:leavepictureinpicture`, `event:pointerlockchange`, `event:pointerlockerror` |
| #443663 | `pattern:accordion`, `pattern:breadcrumb`, `pattern:carousel`, `pattern:disclosure` |

## Excluded

| Reason | Items |
|---|---|
| Describes something a screen reader follows, not something a user sees. | `aria:aria-activedescendant`, `aria:aria-atomic`, `aria:aria-controls`, `aria:aria-flowto`, `aria:aria-haspopup`, `aria:aria-keyshortcuts`, `aria:aria-live`, `aria:aria-owns`, `aria:aria-relevant` |
| Only used by braille displays. | `aria:aria-braillelabel`, `aria:aria-brailleroledescription` |
| Describes structure that counts and positions already test, or that a role implies. | `aria:aria-colcount`, `aria:aria-colindex`, `aria:aria-colspan`, `aria:aria-multiline`, `aria:aria-orientation`, `aria:aria-posinset`, `aria:aria-rowcount`, `aria:aria-rowindex`, `aria:aria-rowspan`, `aria:aria-setsize` |
| Deprecated in ARIA 1.1. | `aria:aria-dropeffect`, `aria:aria-grabbed` |
| Only marks up text. | `element:abbr`, `element:address`, `element:b`, `element:bdi`, `element:bdo`, `element:blockquote`, `element:br`, `element:caption`, `element:cite`, `element:code`, `element:data`, `element:del`, `element:dfn`, `element:em`, `element:i`, `element:ins`, `element:kbd`, `element:mark`, `element:pre`, `element:q`, `element:rp`, `element:rt`, `element:ruby`, `element:s`, `element:samp`, `element:small`, `element:span`, `element:strong`, `element:sub`, `element:sup`, `element:time`, `element:u`, `element:var`, `element:wbr`, `role:blockquote`, `role:caption`, `role:code`, `role:definition`, `role:deletion`, `role:emphasis`, `role:insertion`, `role:mark`, `role:strong`, `role:subscript`, `role:superscript`, `role:term`, `role:time` |
| Not part of what a user sees. | `element:base`, `element:head`, `element:link`, `element:noscript`, `element:script`, `element:slot`, `element:style`, `element:template` |
| Nothing inside can be found or read. Only screenshots can check it. | `element:canvas` |
| Has no ARIA role, so only text or a selector can find it. | `element:dd`, `element:dl`, `element:dt` |
| Means nothing by itself. The word `element` covers finding it. | `element:div` |
| Legacy ways to embed content. Iframes cover the modern way. | `element:embed`, `element:object` |
| Deprecated or non-standard. | `event:DOMActivate`, `event:DOMFocusIn`, `event:DOMFocusOut`, `event:textInput` |
| Fired for several unrelated things. Their own states cover each. | `event:abort` |
| Animation details. A library waits for these, but a user doesn't act on them. | `event:animationcancel`, `event:animationend`, `event:animationiteration`, `event:animationstart`, `event:transitioncancel`, `event:transitionend`, `event:transitionrun`, `event:transitionstart` |
| Installing a web app is outside a page's UI. | `event:appinstalled`, `event:beforeinstallprompt`, `event:installresult` |
| Browser or framework internals, or too new and specialised, with no meaning to a user. | `event:autofill`, `event:beforematch`, `event:clipboardchange`, `event:command`, `event:contentvisibilityautostatechange`, `event:fencedtreeclick`, `event:freeze`, `event:languagechange`, `event:location`, `event:navbeforefocus`, `event:navnotarget`, `event:pagereveal`, `event:pageswap`, `event:portalactivate`, `event:prerenderingchange`, `event:promptaction`, `event:promptdismiss`, `event:resume`, `event:slotchange`, `event:stream`, `event:validationstatuschange` |
| Needs virtual reality hardware. | `event:beforexrselect` |
| Needs a language input method, which a test can't simulate well. | `event:compositionend`, `event:compositionstart`, `event:compositionupdate` |
| Graphics internals. Only screenshots can check a canvas. | `event:contextlost`, `event:contextrestored`, `event:webglcontextcreationerror`, `event:webglcontextlost`, `event:webglcontextrestored` |
| DRM internals. | `event:encrypted`, `event:waitingforkey` |
| Needs a game controller. | `event:gamepadconnected`, `event:gamepaddisconnected` |
| Pointer internals, with no meaning of their own to a user. | `event:gotpointercapture`, `event:lostpointercapture`, `event:pointercancel`, `event:pointerrawupdate` |
| Messages between scripts, not part of the UI. | `event:message`, `event:messageerror` |
| Changes how screen readers behave, or too specialised for general UI testing. | `role:application`, `role:document`, `role:math`, `role:note` |
| Deprecated in ARIA 1.2. | `role:directory` |
| These mean "no meaning". The word `element` covers finding them. | `role:generic`, `role:none`, `role:presentation` |
| Rarely used, and the HTML element it comes from is obsolete. | `role:marquee` |
