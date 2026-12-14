# Design

An Apple-style interface in a light and a dark theme: grouped cards on a grey (light) or true black (dark) page, capsule controls, large titles, and colour used for data. Mockups: the "Training coach — key screens" canvas (Today, Live workout, Workout review, Coach); the November 2026 restyle followed Mobbin references for a health home screen and coach chats, and the second restyle that month moved the chrome to iOS 26 Liquid Glass after the leading apps of the category (WHOOP, Oura, Bevel, Cal AI, Ladder, Apple Fitness, Gentler Streak).

## Tokens

All values live in `src/ui/palette.ts` and `src/ui/theme.ts`. Both themes have the same names; components read them through `useTheme()` and never hold a colour of their own.

| Token        | Light                                      | Dark                                       | Use                                                    |
| ------------ | ------------------------------------------ | ------------------------------------------ | ------------------------------------------------------ |
| `bg`         | `#F2F2F7`                                  | `#000000`                                  | Screen background                                      |
| `surface`    | `#FFFFFF`                                  | `#1C1C1E`                                  | Cards; glass when transparency is reduced              |
| `raised`     | `#E5E5EA`                                  | `#2C2C2E`                                  | Controls and tiles, on a card or on the page           |
| `line`       | `#C6C6C8`                                  | `#38383A`                                  | Separators between rows, dividers, chart rules         |
| `ink`        | `#000000`                                  | `#FFFFFF`                                  | Text                                                   |
| `muted`      | `#66666A`                                  | `#98989F`                                  | Secondary text                                         |
| `accent`     | `#006D9E`, white text on it                | `#64D2FF`, black text on it                | The one interactive colour: buttons, active tab, focus |
| `accentSoft` | the accent at 8%                           | the accent at 12%                          | The selected day and the selected sidebar item         |
| status       | `#0040DD`, `#1F7634`, `#C03200`, `#CF0014` | `#0A84FF`, `#30D158`, `#FF9F0A`, `#FF6961` | `info`, `ok`, `warn`, `over`                           |
| sports       | `#006D9E`, `#C03200`, `#AF52DE`, `#1F7634` | `#64D2FF`, `#FF9F0A`, `#BF5AF2`, `#30D158` | `run`, `ride`, `swim`, `strength`                      |
| `glass`      | white at 72%                               | `#1C1C1E` at 72%                           | Glass fill on the web, under the blur                  |
| `glassBar`   | white at 92%                               | `#1C1C1E` at 88%                           | Web glass that floats over moving content              |
| `glassPlain` | white at 92%                               | `#1C1C1E` at 92%                           | Glass fill without blur (Android, iOS before 26)       |
| `glassPill`  | black at 4%                                | white at 14%                               | The selected tab, segment and the current coach button |
| `glassEdge`  | white at 80%                               | white at 14%                               | The hairline light edge of glass                       |
| `glassShade` | black at 12%                               | black at 50%                               | The soft shadow under glass on the web                 |

The light theme uses Apple's grouped system colours (systemGroupedBackground, white cards, systemGray5 for controls, the opaque separator). Apple's light status colours are too pale to read as text on white, so the light `accent`, `muted` and status colours start from Apple's accessible (increased contrast) variants of cyan, grey, blue, green, orange and red, each darkened by the smallest step that reaches 4.5:1 on the page, on a card and on `raised`. The dark `over` is Apple's accessible (increased contrast) red, so red text on a control (the Sign out button) reaches 4.5:1, and the dark soft tint is 12% so secondary text on it reaches 4.5:1. In both themes every text colour reaches 4.5:1 on the page and on a card, `ink`, `muted`, `accent` and `over` reach it on `raised`, the accent's text reaches 4.5:1 on the accent, and the accent and `muted` read on the soft tint over the page and over a card. `src/ui/palette.test.ts` checks these numbers.

Each sport has its own colour key, so a sport can change colour without touching the status colours. Run keeps the accent's cyan, ride is orange and strength green, and swim is Apple's purple (systemPurple), so it no longer reads as a second blue next to run. Every sport colour reaches 3:1 on a card, and every two sport colours are at least 45 degrees apart in hue, in both themes; `palette.test.ts` checks both. "Other" uses `muted`.

Heart-rate zones Z1 to Z5 come from `useZones()`: grey `#8E8E93`, then `info`, `ok`, `warn` and `over` of the active theme, so every zone reaches 3:1 on a card in both themes. Colour carries data; the interface itself stays neutral apart from the accent.

Cards have no border and a 26-point radius with Apple's continuous corner curve (`borderCurve: 'continuous'`, iOS only), as do buttons, chips, fields, tiles and the tab bar; round icon buttons stay circles. Buttons, chips and the tab bar are capsules. Rows stacked inside a card (proposals in the chat, notes, gear, time off, trips, sessions, planned sessions, records, paces, the parts of a session, workout steps, muscle groups) are separated by a hairline in `line`, as in an inset grouped list (`ui/Rows.tsx`). Depth comes from the greys, not from shadows or outlines; glass (below) is the one layer that floats and carries a shadow. Text fields (`ui/Field.tsx`, the chat composer) are the one exception: their fill differs from a card by little, so they carry a hairline border in `line`; buttons and tiles stay borderless. Buttons in a wrapping row of questions (follow-ups and starters in the chat) wrap a long label inside the button. Chips (`ui/Chips.tsx`) wrap onto further lines and never scroll sideways, so no chip is ever cut at the edge.

## Navigation

On phones the tab bar is a glass capsule that floats over the content, inset 16 points from the sides and resting on the home indicator's safe area (at least 12 points from the bottom edge), with no band behind it. The coach button floats beside it as a separate round glass button of the same height (the tab bar with a separate trailing button, as WHOOP and Oura do). It is tinted with the accent, and on the Coach screen it shows as the current item (untinted glass, a light pill and the accent icon) instead of disappearing. The selected tab has the accent icon and label on a light pill (`glassPill`), as in iOS 26. Tab labels are 10 points, as in Apple's tab bar, so five tabs and the coach button fit at 360 points wide with every target at least 44. Content scrolls underneath and shows through; the shell measures the bar and every screen adds that height to its bottom padding (`ChromeInset` in `ui/chrome.ts`), so the last item can always scroll clear of it. While the keyboard is open, screens drop that height from their bottom padding, since the keyboard covers the bar. On the web the page's scroll container also carries `scroll-padding` (the compact title on top, the bar at the bottom), so keyboard focus never lands under the chrome. On wide screens the sidebar is a glass panel inset 12 points from the window and from the main area on every side, over one ambient field that runs behind the whole window, with the coach as its last entry.

An unknown address shows "Page not found" inside the normal shell, with one sentence and a button back to Today.

## Glass

Glass is the navigation layer that floats over content: the tab bar and coach button, round header buttons (sync, settings, back, the strength log), the compact title, the Analysis period control, the chat composer and its camera and microphone buttons, the follow-up and starter questions in the chat, the vitals on Today and the sidebar on wide screens. Content itself (cards, rows, charts) stays solid. `ui/Glass.tsx` is the one component, with a platform file per renderer:

- iPhone on iOS 26 or later: `GlassView` from `expo-glass-effect`, the system's own Liquid Glass material, used only when `isGlassEffectAPIAvailable()` and `isLiquidGlassAvailable()` are both true. Pressable glass sets `isInteractive`, and `colorScheme` follows the app's own appearance choice (`useScheme()`), so Settings > Appearance wins over the device. Apple advises against opacity below 1 on glass or its parents, so no glass and no parent of glass is ever faded or dimmed: press feedback dims the pressable inside the glass, and glass fades in and out by switching `glassEffectStyle` between `regular` and `none` with the SDK's own animation (`animate`, 180 ms), while text inside may fade on its own.
- Web (`Glass.web.tsx`): `backdrop-filter: blur(24px) saturate(180%)`, a 1-pixel inset `glassEdge` highlight and a soft `glassShade` shadow. Glass in the content (header buttons, vitals, the period control, questions in the chat) uses the `glass` fill; glass that floats over moving content (`floating`: the tab bar, the coach button, the message row, the compact title) uses the stronger `glassBar`, so every tab label holds 4.5:1 over anything that can scroll under it: the page, cards, tiles, the accent and the text on it, every status and sport colour and every glow. That is the least opacity that holds (92% light, 88% dark); `palette.test.ts` checks it. Hiding and showing fades the fill, blur and shadow with a CSS transition, never opacity.
- Android and iOS before 26: the `glassPlain` fill without blur, which meets the same rule.
- Reduced transparency (iOS `AccessibilityInfo.isReduceTransparencyEnabled` and its change event; on the web the `prefers-reduced-transparency: reduce` media query): every glass becomes the solid `surface`, with no blur. The setting is read once for the whole app, with one listener, by `watchAccessibility()` when the app starts (`ui/watchAccessibility.ts` and its web twin) into a small store (`ui/useAccessibility.ts`, `ui/flag.ts`); on the web it is known before the first paint. On the iPhone the answer arrives a moment after start, so the glass never swaps components when it changes: `GlassView` stays mounted, turns its style to `none` and takes the solid fill, and a focused text field keeps its focus.

A tinted glass (the coach button) is the accent on every renderer except Liquid Glass, where the system tints the material.

### Ambient field

Behind the top of every screen a soft radial colour field fades from its colour at the top centre into the page background over about one screen height (`ui/Ambient.tsx`, drawn with `react-native-svg`), so the glass has something to refract. On Today it takes the readiness band colour (`ok`, `warn` or `over`) and appears only once readiness is known, fading in (at once with reduced motion), so it never starts in the accent and changes colour; loading screens have no field. Elsewhere and in the chat it is the accent. On wide screens there is one field behind the whole window, sidebar included, drawn by the shell in the colour the current screen asks for (`SharedField` in `ui/chrome.ts`); screens then paint no background of their own. Its strongest point is the colour at 12% over white in the light theme and at 15% over black in the dark one (`ui/glow.ts`); every text colour still reaches 4.5:1 there, which `palette.test.ts` checks for the accent and every status colour. The field stays put while the content scrolls.

On Today the readiness ring, its words and the three vitals sit on the field instead of in a card (as Oura and Bevel do); the vitals are glass tiles. The cards below stay solid grouped cards.

### Scroll edge

As soon as the large title starts to pass under the status bar (the page has scrolled by its top padding), a soft scrim fades in: it fades from the field's colour behind the status bar down to nothing, the status bar's height plus 24 points tall, so the clock stays legible over scrolling content. On wide screens its left edge also fades out over 64 points, so it meets the field that runs behind the sidebar without a hard edge. The title, centred in 16-point semibold inside a small floating glass capsule just below the status bar, waits until the whole large title block (title, note and header buttons, as `PageHeader` measures it) has scrolled out of view, so the two titles never overlap, as iOS hands over from the large to the inline title; until the block has been measured the capsule does not appear. The scrim lets touches through; the capsule takes them, and tapping it scrolls the page to the top, as the status bar does on iOS. At the top of the page neither exists in the tree: they mount when they appear and unmount once faded out (`ui/usePresence.ts`), so a hidden glass never waits for visibility. A screen without a title has no compact chrome. `PageHeader` hands its title and where its block ends to the screen (`useScreenTitle`), and `ui/Screen.tsx` draws the chrome once for every screen (`ui/CompactTitle.tsx`, `ui/Scrim.tsx`, the edges in `ui/scrollEdge.ts`). With reduced motion it shows or hides at once. The header buttons scroll away with the large title.

### Why not native tabs

`expo-router/native-tabs` would give the system tab bar, but it would turn every route into a stack inside a tab, it cannot place the coach button beside the bar on iOS 26 (the separate prominent tab arrives with iOS 27), and the wide web layout with the sidebar would need a separate implementation. The shell keeps its own bar and draws it with the system glass instead.

## Choosing the theme

The app follows the device appearance and switches as soon as it changes. Settings has an Appearance choice of System, Light or Dark. The choice is kept on the device: in the keychain through `expo-secure-store` on the iPhone and in `localStorage` on the web (`lib/appearanceStorage.ts` and its `.web.ts` twin), read once when the app starts and applied at once when changed (`ui/appearance.ts`). `ui/scheme.ts` resolves the theme from the choice and the device value; an unknown device value counts as light.

- On the iPhone the choice also sets the app's interface style (`Appearance.setColorScheme`), so the keyboard and system sheets match; `app.json` has `"userInterfaceStyle": "automatic"` and no fixed root background, so iOS shows its own light or dark background behind the views.
- `ui/SystemChrome.tsx` sets the status bar to light or dark content and, on the web, the page background and `color-scheme`, so scrollbars and form controls match.
- On the web, `public/index.html` (the page template of the export) reads the saved choice and the device preference before the scripts load and paints the page background and `color-scheme`, so the first paint is already in the right theme. It repeats the storage key `appearance` and the two page colours; change them together.

## Type

The system typeface (San Francisco on Apple devices), which covers Latin and Cyrillic, so English and Bulgarian share it and no font has to load before the first screen. Numbers use the rounded system face: readiness, paces, times, heart rate. Stat values (`ui/Stat.tsx`) are 20 points (Apple's Title 3), which leaves room for a wider system font in three columns at 360 points. A short unit sits beside the number in small text ("190 km", "5:45 /km", "8h 06m"), a long one goes under the number as a label ("1.20" over "m per beat"), and a value never breaks onto a second line; on the iPhone it shrinks to fit rather than wrap. Distances of 100 km or more drop the decimal. Stat grids (`ui/Stats.tsx`) put up to three values in a row on a phone and four or more two by two; on wide screens up to four share a row and the rows are balanced. The `hero` variant (96) is only for the live-workout countdown; the readiness score sits in a ring at `display` size.

## Signature

The workout profile: each step of a session drawn as a block whose width is its duration and whose height and colour are its zone. It appears on Today (the planned session), the live workout (progress through it) and the review (planned against actual).

## Rules

- Sentence case everywhere; no all-caps labels.
- Every pressable is at least 44 points with an accessibility label; the day cells of the week strip and the calendar reach 44 at 360 points wide by using the card's padding.
- A placeholder that shows an example starts with "e.g." ("e.g. 20.12.2026"). A hint that is not an example goes in a note under the field, never in the placeholder.
- Text scales with the system text size (Dynamic Type); nothing turns font scaling off.
- Copy names what the person does: "Start session", "Swap", "Talk about this session".
