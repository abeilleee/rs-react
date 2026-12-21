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

## 2026-12-17 — API layer & error handling

- **Did:** Implemented the API layer and a unified error-message mapper for UI display: `fetchData<T>` — generic fetch wrapper, `fetchCharacters({page})`, `fetchCharacter(id)`, `HttpError` extends Error — carries status, sets name = 'HttpError', message HTTP error: ${status}, `getErrorMessage(error: unknown): string | null` — maps error types to user-friendly text.
- **Options considered:** (1) Error representation: A) throw raw Response / status codes; B) custom HttpError class with status; C) return { ok, data, error } result objects. Chose B — keeps status available for UI, and lets getErrorMessage discriminate by instanceof. (2) Abort/timeout handling: A) treat all errors uniformly; B) special-case DOMException names before generic mapping. Chose B — AbortError must return null (not an error message) so cancelled requests don't flash UI errors; TimeoutError gets its own message. (3) URL construction: A) string concatenation; B) URL + searchParams. Chose B — safer encoding, cleaner page param handling, consistent with fetchCharacter string template for path-only URLs.
- **Decision & justification:** Centralized fetch in fetchData<T> so every endpoint gets the same ok-check and HttpError contract; getErrorMessage is a pure function (easily unit-tested) that returns string | null, letting callers decide whether to render or ignore (null = no UI error). HttpError as a class (not plain object) enables reliable instanceof checks across module boundaries.
- **Concepts explained:** Why AbortError returns null rather than a message — cancellation is not a failure. Generic fetchData<T> + as T cast — caller owns the DTO type. new URL(BASE_URL) + searchParams — proper query-string encoding vs manual concatenation.
- **TODO:** Implement `getErrorMessage` + shared hook + wire loading/error UI in catalog page; handle AbortError on unmount.

## 2026-12-18 — Catalog, Card, Badge, Message components

- **Did:** Added `Catalog` (renders UI by request state), `Card` (character card with image fallback, status badge, details), `Badge` (status variant), `Message` (info/error block), `CardSkeleton`.
- **Options considered:** Not discussed in this chat (implementation and rationale reported by student).
- **Decision & justification:** Discriminated union State<T> (loading | error | empty | success) — it gives an exhaustive switch and prevents accessing state.data without narrowing the type. Card is a link as a whole so that clicking navigates to the detail page. Badge and Message were extracted for separation of concerns and cleaner code. (student's words)
- **Concepts explained:** None in this session.
- **TODO:** `Card` link `id` param is a placeholder until details route/URL schema is decided; decide URL schema for pagination + details.

## 2026-12-18 — useRequest / useCharacters / useCharacter hooks

- **Did:** Added generic `useRequest<T>` (fetch with `AbortController`) and thin `useCharacters`/`useCharacter` hooks that provide a stable `fetchFn` via `useCallback`. Added signal.aborted guards before every setState in useRequest to prevent stale updates.
- **Options considered:** Whether to guard setState with signal.aborted. Without guards, a race is possible when fetchFn resolves (or rejects with a non-AbortError) after the effect cleanup has already called controller.abort() — the stale setState would overwrite the new request's state. Considered: (a) no guards, relying on fetch rejecting with AbortError — rejected, because it assumes fetchFn always respects the signal and leaves a narrow window between response.json() resolution and setState; (b) requestId ref + abort — more robust but more code; (c) signal.aborted guards before each setState — chosen as a cheap, explicit safeguard that covers both the "fetchFn ignores signal" case and the microtask window.
- **Decision & justification:** "Extracted the logic into a universal hook to reuse it. Cancellation is not treated as an error (just return); 404 sets status to `empty`. Added signal.aborted checks before setState — fetchData passes signal to fetch, so abort() cancels the request and rejects with AbortError, but a narrow window remains between response.json() resolving and setState; the guards also protect against a fetchFn that doesn't respect the signal." (student's words)
- **Concepts explained:** AbortController/AbortSignal — how cancellation propagates through fetch; why AbortError is not treated as an error; the race between async resolution and effect cleanup.
- **TODO:** Fix - .

## 2026-12-18 — Search bar, debounce, URL sync, wire hooks to Main

- **Did:** Added `SearchBar` (controlled input) and `useDebounce` (400ms); wired `MainPage` to URL search params (`page`, `search`) via `useSearch`/`validateSearch`; debounced input updates URL (`page` reset to 1), URL search value syncs back to input.
- **Options considered:** Search/page in URL search params vs local component state. Task requires search params in the URL; no other options discussed in chat.
- **Decision & justification:** "Stored in URL because the task requires search params in the URL. Debounce so we don't send a request on every typed letter. On new search reset page to 1. Input and URL are synced: debounced value changes URL, and URL change updates input value (adjusting state when a prop/URL changes pattern)." (student's words)
- **Concepts explained:** "Adjusting state when a prop changes" pattern (render-time guard) vs calling `setState` inside `useEffect`.
- **TODO:** `Pagination` is a placeholder; decide URL schema for pagination + details.

## 2026-12-19 — Pagination implemented

- **Did:** Implemented `Pagination` (Prev/Next + page numbers) and `getPagination` helper; added `PaginationSkeleton`. `MainPage` renders pagination above/below the catalog when state is `loading` or `success`. Page is read from URL search (`page`) and updated via `navigate` with `replace: true` and `resetScroll: false`; clicks are clamped to `[1, pages]`; pagination is hidden when there is no `pages` value or only 1 page.
- **Options considered:** (1) Prev/Next only — simple, uses `info.next/prev`; (2) Page numbers + Prev/Next — shows total pages, allows jumping, uses `info.pages`. Criteria: UX with many pages, task requirements, API provides `info.pages/next/prev`, `page` already in URL.
- **Decision & justification:** "Chose page numbers + Prev/Next. If there are many pages it's more convenient to see how many pages there are and switch directly to the needed one." (student's words)
- **Concepts explained:** None in this session.
- **TODO:** Decide URL schema for details (`?details=` vs route param) and wire `Card` link; add unit/E2E tests for pagination/routing.

## 2026-12-20 — Master-detail via Outlet (Feature 4)

- **Did:** Made `/characters` a layout route that renders `MainPage` (list + search + pagination) and an `<Outlet />` beside it; added child route `/characters/$characterId` that renders `DetailedPage` (loads by param via `useCharacter`, shows skeleton on loading, message on error/empty, `Card` on success). `Card` links to the detail route with `params` and `search: true`; close button navigates to `/characters` with `search: true` so `page/search` stay in the URL.
- **Options considered:** Parent layout route rendering the list + detail child with a param via `Outlet` (keeps list visible) vs a separate detail view. Criteria: detail must be a route with a param rendered via `Outlet` beside the list; URL must reflect page + selected item; `page/search` must survive open/close; no item selected on first load. Reading: `docs/router.md` (Basic Routing, Hooks) + TanStack Router file-based routing docs.
- **Decision & justification:** "Chose /characters as the root route because TanStack Router does not allow the root / route (index.tsx) to act as a layout with an Outlet, so /characters was used as the parent route with the dynamic $characterId child. Added `/` index route/redirect to catalog." (student's words)
- **Concepts explained:** None in this session.
- **TODO:** Add unit/E2E tests for pagination, detail open/close, search, 404.

## 2026-12-20 — E2E specs implementation (Feature 9)

- **Did:** Added `e2e/` specs, page objects, fixtures, and the API mock. Covered the key user journeys: paginating the list, opening and closing a detail view, searching, and hitting a 404.
- **Options considered:** E2E structure — inline selectors vs POM + shared auto-fixture; detail locator — unscoped `h3.first()` vs scope via data-testid; `goto()` readiness — pagination visible vs container status; default-page test — URL-only vs additional UI assertion; 404 spec — with/without API mock. Reading: `docs/README.md` → Playwright (locators, fixtures).
- **Decision & justification:** For structure, the student chose POM for reusable actions and moved the auto-fixture into a separate file so it can be reused in most other tests that need the API mocked beforehand. The default-page test intentionally checks only the URL because `page=1` by default is the behavior under test. The 404 spec needs no API mock because it is a non-existent route. `goto()` waits on container status. For the detail locator: "the detail card shares its `<h3>` name heading with list cards, so a role/name locator would also match the list card; `data-testid="character-detail"` scopes the locator to the detail view only and works even when the list is rendered beside it." (student's words)
- **Concepts explained:** Role-based locators vs CSS attribute selectors; web-first assertions; why an unscoped `.first()` heading can pass without proving the detail view rendered; auto-fixture API mocking; readiness waits via explicit status attributes.
- **Skills used:** /e2e-review
- **TODO:** -.

## 2026-12-20 — Unit tests (API, utils, components) + MSW setup

- **Did:** Set up **MSW** for API mocking in tests (`src/mocks/handlers.ts`, `src/mocks/server.ts`, `src/tests/setupTests.ts`, fixtures) and updated Vitest config/excludes. Added unit tests for `getErrorMessage`, API layer (`src/api/api.test.ts`, including request/error handling with mocked API), and UI components (`Badge`, `Button`, `CardSkeleton`, `Footer`, `Header`, `Message`, `PaginationSkeleton`, `AboutPage`).
- **Options considered:** MSW vs. manual `vi.mock`/`vi.spyOn` on the API module (and vs. `msw/node` + fetch interception).
- **Decision & justification:** Chose **MSW** because it mocks at the network level, handlers can be reused across tests and environments, and per-test overrides (e.g. error responses) are simple via `server.use(...)`.
- **Concepts explained: ** MSW request handlers, `server.use()` overrides, `setupServer` in `setupTests.ts`.
- **TODO:** - .

## 2026-12-21 — Unit tests (routing, pages, hooks, components)

- **Did:** Added routing unit tests (`src/tests/routes/routing.test.tsx`, route test utils) covering route rendering/navigation scenarios. Added unit tests for `useRequest` hook, pages (`MainPage`, `DetailedPage`, `NotFoundPage`), and components/helpers (`Card`, `Catalog`, `Pagination`, `getPagination`, `SearchBar`). Continued using **MSW**/test fixtures where API mocking was needed.
- **Options considered:** For routing tests — render the full app with a real router vs. render via a test-only helper that creates a TanStack Router with `createMemoryHistory` and mounts `RouterProvider.
- **Decision & justification:** Followed the **TanStack Router testing docs** and built `renderWithFileRoutes` / `createTestRouterFromFiles` around `createRouter({ routeTree, history: createMemoryHistory({ initialEntries: [initialLocation] }) })` + `RouterProvider`. This keeps routing tests isolated and fast.
- **Concepts explained:** TanStack Router testing with `createMemoryHistory` + `RouterProvider` vs. React Router's `MemoryRouter`.
- **TODO:** Verify coverage thresholds.
