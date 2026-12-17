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

## 2026-12-16 — Router setup: TanStack Router + page templates

- **Did:** Installed and configured TanStack Router (`@tanstack/react-router`, `@tanstack/router-plugin`, `@tanstack/react-router-devtools`); configured `tanstackRouter()` plugin before `react()` in `vite.config.ts`; replaced `App.tsx` with `RouterProvider` in `src/main.tsx` and registered router types via `declare module`; created `src/routes/__root.tsx` (Header + `<Outlet />` + Footer + `notFoundComponent`), `src/routes/index.tsx`, `src/routes/about.tsx`; scaffolded `NotFoundPage` and `global.module.css` (`layout`/`main`).
- **Options considered:** React Router (declarative/data mode) vs TanStack Router.
- **Decision & justification:** Student chose TanStack Router for convenient file-based routing, auto root tree generation via vite-plugin, typed search params, and typed path params — `<Link to>` and `useNavigate()` are checked at compile time, invalid routes and missing/wrong params are caught before runtime.
- **Concepts explained:** Why `tanstackRouter()` must precede `react()` in Vite plugins.
- **TODO:** Decide URL schema for pagination + details.

## 2026-12-17 — About and NotFound pages + header navigation

- **Did:** Styled `AboutPage` (author/course links) and `NotFoundPage` (404 code, message, "Back to main" link). Updated `Header` to show Catalog/About nav links with active-link styling (`data-status="active"`), made title a link to `/`, and adjusted shared layout/tokens/global link styles (`global.module.css`, `index.css`, `tokens.css`, header/about/not-found CSS modules).
- **Options considered:** Nav active-state styling approach.
- **Decision & justification:** About — per task spec: author, GitHub link, and course link. 404 — per task spec: clear message and a link back to the app. Active nav styling via `data-status="active"` — intentional choice for TanStack Router.
- **Concepts explained:** None in this session.
- **TODO:** -.
