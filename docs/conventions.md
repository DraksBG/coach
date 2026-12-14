# Code conventions

These rules are binding for every file in this repository.

## General

- No comments in code files. Explanations live in `docs/`. Known limits of a shortcut go in `docs/shortcuts.md`, never in a code comment.
- One responsibility per file. Files stay under about 120 lines, functions under about 30, components under about 60.
- Nothing is written twice. Anything used in two places moves to `core`, `ui`, or a shared hook.
- Minimum code that solves the task. No speculative options, flags, parameters, or abstractions.
- Standard library and installed packages first. A new dependency needs a reason a few lines of code cannot meet.
- SOLID: a file changes for one reason; a new sport, goal type, metric, screen, or chart is added as a new entry or file, never by editing a switch in existing code; features depend on the ports in `src/data/ports.ts`, never on Supabase.
- Prefer data tables over branching (`readonly` arrays of rules, maps from key to value).

## TypeScript

- `strict` and `noUncheckedIndexedAccess` are on. No `any`, no `as` casts except at a trust boundary, no non-null `!`.
- `type` aliases, never `interface`. Union types, never `enum`. No classes.
- Functions are `const name = (…) => …`. Named exports everywhere except React components and route files.
- Early returns are always block-scoped: `if (!x) { return null; }`.
- Tabs for indentation, single quotes, Prettier decides the rest (`npm run format`).

## Imports

- App code imports through aliases: `@/…` for `src/…`, `@core/…` for the domain. Never `../../`.
- Files inside `supabase/functions/` import each other relatively with the `.ts` extension, because Deno requires it.
- Layers import inward only: `app → features → data → core`, `features → ui`. `ui` and `core` import nothing from the app.

## React

- Components are arrow functions with a default export, and props are a `type XProps` above the component.
- No `React.FC`, no `forwardRef`. The React Compiler is on: no manual `useMemo`, `useCallback`, or `memo`.
- A component renders; a hook (`useX`) holds one use case. Screens compose components and hooks and hold no logic of their own.
- Server state goes through TanStack Query, with keys from `src/data/keys.ts`. No `useEffect` for fetching.
- Styles are a `StyleSheet.create` block at the bottom of the file. Colours, spacing, radii, and type sizes come only from `@/ui/theme`.
- Every pressable has `accessibilityRole` and a label, and a touch target of at least 44 points.
- Route files in `src/app/` only render a feature screen.

## Units

- Distances are metres, durations seconds, heart rate bpm, power watts, pace seconds per kilometre.
- Formatting goes through `@/ui/format`. Dates are `YYYY-MM-DD` strings.

## Tests

- Domain code in `core` is written test-first with `node:test` and `node:assert/strict`: write the test, watch it fail, write the code, watch it pass.
- One behaviour per test, named after the behaviour. Real code, no mocks.
- `npm run check` (type-check, lint, tests) passes before any work is called done.
- A change to a screen also passes `npm run e2e` (the browser tests on the demo athlete). A UI bug gets a browser test that fails before the fix.
