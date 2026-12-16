# Decision log — Character Catalog (Task 2)

## 2026-12-16 — Added Stylelint

- **Did:** Added Stylelint for CSS linting (`stylelint.config.mjs`, `stylelint` + `stylelint-config-standard`/`stylelint-config-clean-order`, `lint:css`/`lint:css:fix` scripts) and wired `pnpm lint:css` into `.husky/pre-commit`.
- **Options considered:** n/a (tooling addition reported by student; no coaching decision recorded in this chat).
- **Decision & justification:** clean-order enforces logical property grouping (positioning → box model → typography → visual → animation), auto-sorts via `--fix`, and is compatible with the chosen stylelint and standard-config versions.
- **TODO:** Run `pnpm lint:css` to confirm it passes.

## 2026-12-16 — Base styles, fonts, favicon, initial components

- **Did:** Added Google Fonts (Lato for site text, Lilita One for header) via `index.html`; added custom base reset in `src/index.css` and `src/tokens.css`; added favicon (`public/favicon.png`); scaffolded Header/Footer/Button components.
- **Options considered:** Google Font vs local font files; custom CSS reset vs a reset library (e.g. `modern-normalize`)
- **Decision & justification:** Student chose Google Fonts Lato (body) + Lilita One (headings) — free, no local font files to bundle. Custom CSS reset was preferred over a library to keep dependencies minimal and control every rule explicitly.
- **Concepts explained:** Why a custom reset is enough for this project.
- **TODO:** - .
