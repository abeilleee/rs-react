# Decision log — Mini-shop (Task 3)

## 2026-12-23 — Toolchain, base styles and layout shell

- **Did:** Updated Vite/TS config (`@` → `./src` alias, `@types/node`, `server.open`, coverage `include`), oxlint rules (`react/self-closing-comp`, `max-lines-per-function` with test overrides, `erasableSyntaxOnly: false`), import sorting via oxfmt/oxlint, stylelint with `lint:css` in `.husky/pre-commit`, and an oxfmt formatting pass. Added the CSS reset, Lato font and favicon. Added `src/tokens.css` with light/dark CSS custom properties keyed on `[data-theme]`, `src/global.module.css` flex layout, `src/utils/cn.ts`, and `Header`, `Footer`, `Button` components wired into `App`.
- **Options considered:** None presented through the task's decision points for these setup and UI-shell commits.
- **Decision & justification:** Unresolved (not student's call) — the commits above were made without running the task's gated decision points. Still open: state library, store shape/slices, Context vs store, cart persistence, router, unit-testing and E2E scope (no choice or justification logged yet).
- **Concepts explained:** None.
- **TODO:** - .
