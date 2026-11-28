# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

`@fransek/ui` is a published React component library and design system built on top of [Base UI](https://base-ui.com) (`@base-ui/react`) unstyled primitives. Components are styled with Tailwind CSS v4 using a CSS-variable–based theme, composed via the `cn` utility (clsx + tailwind-merge). It ships as a dual ESM/CJS package with per-component entry points.

This is a pnpm workspace (`pnpm-workspace.yaml`); use `pnpm`, not `npm`. The library package lives at the repo root; `apps/*` holds workspace consumers.

## Commands

```bash
pnpm build            # Bundle the library with Rollup (ESM + CJS + theme.css)
pnpm dev              # Rollup in watch mode
pnpm test             # Vitest, single run
pnpm test:watch       # Vitest watch mode
pnpm coverage         # Vitest with v8 coverage
pnpm lint             # eslint --fix on src/
pnpm format           # prettier --write on src/
pnpm validate         # tsc --noEmit && lint && format && test (run before committing)
pnpm storybook        # Storybook dev server on :6006
pnpm build-storybook  # Static Storybook build
```

Run the tests for a single component's stories: `pnpm vitest --run src/components/date-picker/date-picker.stories.tsx` (or `-t "<name>"` to filter by test title). There are no standalone `*.test.*` files — stories are the test suite.

Tests use the Storybook Vitest addon and run in a real Chromium browser via Playwright — the `storybook` Vitest project turns each story into a test, so Playwright browsers must be installed (`pnpm exec playwright install chromium`).

## Architecture

```
src/
  components/   # One directory per component; the public API
    <name>/
      <name>.tsx          # The component
      <name>.stories.tsx  # Its stories (also serve as tests)
      index.ts            # Barrel: export * from "./<name>"
  lib/
    utils.ts    # cn(), cnBaseUI(), mergeProps(), tw(), useMergeProps(), useMergeRefs()
    types.ts    # FieldAttributes shared across form components
  stories/      # Non-component stories (theme, examples, utils) + Storybook assets
  theme/        # Tailwind v4 CSS theme (light.css / dark.css tokens, theme.css aliases)
  index.ts      # Barrel export — every public component/type re-exported here
```

**Component pattern.** Each component extends the corresponding Base UI primitive's props interface and spreads remaining props onto the primitive:

- Export an `interface <Name>Props extends BaseUI<Name>Props` and add design-system props (e.g. `variant`, `size`).
- Forward the caller's props onto the primitive with `mergeProps(userProps, { className: tw("…") })` from `lib/utils` — it merges `className` and `style` (handling Base UI's `string | (state) => string` duality) and spreads everything else, so components no longer split `className` out by hand. See `card/card.tsx`/`fieldset/fieldset.tsx` for the pattern and any Base UI wrapper (`tabs/tabs.tsx`, `select/select.tsx`) for sub-prop forwarding. Keep computed attributes (`data-validating`, `aria-labelledby`) as explicit JSX before the `{...mergeProps(...)}` spread to preserve override precedence.
- `mergeProps` never merges refs — it spreads them like any other prop, so the caller's ref reaches the element untouched. Only when a component adds a **ref of its own** on top of the caller's do the refs need combining, and that is what `useMergeProps(userProps, { ref: localRef, className: tw("…") })` and `useMergeRefs(userProps.ref, localRef)` (for a bare `ref` attribute, see `date-picker/date-picker.tsx`) are for. Reach for them in that case only: a merged ref has to be built during render, so it arrives with a new identity every render, React detaches and reattaches it on every commit, and Base UI primitives — which register their trigger element from that callback ref and write the registration to a store — loop back into another render ("Maximum update depth exceeded"). The hooks memoize the merge to avoid exactly that, which is also why they follow the rules of hooks and cannot be called inside conditional JSX; `mergeProps` can, and is the right call everywhere else.
- Wrap literal default class strings in `tw("…")` so the Prettier Tailwind plugin sorts them (`tw` is a no-op identity registered in `tailwindFunctions`); use `cn(...)` for conditional/multi-part defaults. `cnBaseUI()` remains only for the rarer case where the *default* className itself is state-dependent.
- Style **only** with Tailwind utility classes via `cn(...)`; never manually concatenate class strings.
- Style variant/size maps are plain objects keyed by union types (`keyof typeof variantStyles`), and the class-composition function (e.g. `buttonStyles`) is exported alongside the component for reuse.

**Form fields.** The `Field` component provides label / description / error / validation slots. Wrapped inputs accept `fieldProps?: FieldProps` plus the `FieldAttributes` props (`label`, `errorMessage`, `description`, `isValidating`, `isValidatingMessage`, `invalid`, `infoPopover`) directly. Inputs read shared validation state from a parent `Field` via `useFieldContext`.

**Theme.** Tokens are CSS custom properties in `src/theme/light.css` (`:root`, `.light`, `[data-theme="light"]`) and `src/theme/dark.css` (`.dark`, `[data-theme="dark"]`), aliased into Tailwind's `@theme inline` block in `src/theme/theme.css` — there is no `tailwind.config`. The theme can be scoped to any element, not just the root, so hand-written CSS and arbitrary values must reference the raw tokens (`var(--primary)`), never the `--color-*` aliases: those resolve once on `:root` and ignore a nested theme. Semantic tokens follow a `color` / `on-color` pairing (`primary`/`on-primary`, `danger`/`on-danger`, etc.), plus `background`, `foreground`, `track`, `hover`, `active`, `card`, `border`, `primary-subtle`, `secondary`, `muted`, `warning`, `success`, `link`. Shared utilities (`heading-*`, `body`, `link`, `card`, `popup`, `popup-transition`, …) are defined with `@utility` in `src/theme/utilities.css`, including one per color pair (`primary`, `danger-subtle`, …) that sets both `bg-*` and `text-on-*`. Tailwind sorts multi-declaration utilities before single-property ones, so a plain `bg-*`/`text-*` class still overrides half of a pair.

**Build.** `rollup.config.mjs` emits two builds (`dist/cjs`, `dist/esm`) with `preserveModules` so consumers can import individual components (`@fransek/ui/button`, mapped to `dist/*/components/<name>/index.js`). Every `src/components/*/index.ts` is a Rollup entry so these barrels are emitted; stories are excluded from declarations. Peer deps (react, base-ui, lucide-react, date-fns, etc.) are externalized; `react-day-picker` and `date-fns` are optional peers (only the calendar/date-picker need them).

## Adding a component

1. Create `src/components/<name>/<name>.tsx` following the pattern above, plus `src/components/<name>/index.ts` containing `export * from "./<name>";`.
2. Re-export it from `src/index.ts` (`export * from "./components/<name>";`).
3. Add a story in `src/components/<name>/<name>.stories.tsx` (kebab-case, matching the component filename) — stories double as the test suite.

Import other components through their directory barrel (`import { Button } from "../button";`), and shared helpers from `../../lib/utils`.

## Conventions

- Prettier config (`.prettierrc`): 2-space indent, 80 print width, **double quotes**, **semicolons**, trailing commas everywhere. Imports are auto-organized (`prettier-plugin-organize-imports`) and Tailwind classes auto-sorted (`prettier-plugin-tailwindcss`). Note: `.github/copilot-instructions.md` is outdated on this point (it claims single quotes / no semicolons) — follow `.prettierrc`.
- TypeScript strict mode; always type the props interface explicitly.
- Commits must follow Conventional Commits (enforced by commitlint + husky). Releases are automated by semantic-release / release-please from commit messages — do not bump versions manually.
- lint-staged runs prettier, eslint, and `tsc --noEmit` on staged `.ts`/`.tsx` files via the pre-commit hook.

## Agent skills

`.agents/skills/` vendors two skills (pinned in `skills-lock.json`): `base-ui` (Base UI composition, render props, form controls — consult `references/*.md` when working with a specific primitive) and `storybook` (story authoring conventions).
