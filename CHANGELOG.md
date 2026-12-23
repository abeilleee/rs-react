# Decision log — Mini-shop (Task 3)

## 2026-12-23 — Toolchain, base styles and layout shell

- **Did:** Updated Vite/TS config (`@` → `./src` alias, `@types/node`, `server.open`, coverage `include`), oxlint rules (`react/self-closing-comp`, `max-lines-per-function` with test overrides, `erasableSyntaxOnly: false`), import sorting via oxfmt/oxlint, stylelint with `lint:css` in `.husky/pre-commit`, and an oxfmt formatting pass. Added the CSS reset, Lato font and favicon. Added `src/tokens.css` with light/dark CSS custom properties keyed on `[data-theme]`, `src/global.module.css` flex layout, `src/utils/cn.ts`, and `Header`, `Footer`, `Button` components wired into `App`.
- **Options considered:** None presented through the task's decision points for these setup and UI-shell commits.
- **Decision & justification:** Unresolved (not student's call) — the commits above were made without running the task's gated decision points. Still open: state library, store shape/slices, Context vs store, cart persistence, router, unit-testing and E2E scope (no choice or justification logged yet).
- **Concepts explained:** None.
- **TODO:** - .

## 2026-12-23 — Feature 5: Theme via Context API

- **Did:** Implemented the light/dark theme switch with React Context (`ThemeContext`, `ThemeProvider`, `useTheme`) and a top-bar control (`ThemeSwitcher` in `Header`, `role="switch"` + `aria-checked` + `aria-label="Theme"`). `ThemeProvider` sets `<html data-theme>` in a `useEffect`, driving `tokens.css` across the whole app; the theme is persisted in `localStorage` with validation (`themeStorage.ts`), and `Footer` swaps its GitHub logo by theme.
- **Options considered:** "What belongs in Context vs the store (theme vs cart)" — theme in Context vs in a global store, cart in the store vs in Context. Criteria: how often the value changes, how many components read it. Reading: `docs/context-api.md` → _Understanding Context API_; `docs/README.md` → decision map.
- **Decision & justification:** Theme lives in Context, cart lives in the store. Theme changes rarely and is read by one component ThemeSwitcher. So using context is not a problem for this case.
- **Concepts explained:** Context has no selective subscription; toggling the theme attribute on `<html>` inside a `useEffect` is the permitted direct DOM access.
- **TODO:** Add unit tests for the theme context and E2E theme-toggle coverage.
