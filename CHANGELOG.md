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

## 2026-12-23 — API layer and API unit tests

- **Did:** Implemented the API layer (`28ee9a6`): `src/api/api.ts` with `fetchProducts(signal)` against `https://fakestoreapi.com/products` and a generic `fetchData<T>` helper that throws `HttpError` on non-ok responses; `src/api/HttpError.ts`; `Product` type in `src/types.ts`; `getErrorMessage` in `src/utils/getErrorMessage.ts` mapping `AbortError`, `TimeoutError`, `HttpError`, `TypeError` and unknown errors to user-facing messages; and `useFetchProducts` with a discriminated `State` (`loading` / `error` / `success`) plus `AbortController` cleanup. Added API tests (`21da111`): `src/api/api.test.ts` (success payload, requested URL, abort signal forwarding, `HttpError` status, rethrown network/abort errors with stubbed `fetch`) and `src/utils/getErrorMessage.test.ts` (all error branches), exported `BASE_URL`, and added `HTTP_STATUS` constants in `src/constants.ts`.
- **Options considered:**
  - Data source: external FakeStore API vs local `products.json`. Criteria: dependency on the network/service availability, reproducibility of tests and E2E, what the task asks for.
  - Error/abort handling: a dedicated `fetchData<T>` + `HttpError` + `getErrorMessage` + `AbortController` vs inline `response.ok` checks and rethrowing raw errors. Criteria: where errors turn into user-facing messages, behaviour on cancellation/unmount, testability.
  - Where fetching lives: a separate `useFetchProducts` hook with `loading | error | success` vs fetching inside a component. Criteria: reuse, lifecycle/cleanup, how data reaches the catalog. Reading: `docs/README.md`, `docs/state-management.md`.
  - Unit testing strategy: direct tests of `fetchProducts` with stubbed `fetch` + tests of `getErrorMessage` vs exercising network behaviour through components/hooks with RTL vs hitting the real API. Criteria: what the test proves, isolation from the network, determinism, coverage of error branches. Reading: `docs/README.md` → Vitest / React Testing Library.
- **Decision & justification:**
  - FakeStore API — "The task specifies this API, so I think it's better to use the real type rather than a JSON file."
  - Dedicated fetchData<T> + HttpError + getErrorMessage + AbortController — "Extracting the error into a separate class lets me distinguish errors by type."
  - Separate useFetchProducts hook — "It's convenient to isolate the state there."
  - Direct API tests with stubbed fetch + getErrorMessage unit tests — "For this case it was overkill to add MSW; a local fetch stub was enough."
- **Concepts explained:** None.
- **TODO:** - .

## 2026-12-24 — Card, Loader, catalog store and category tabs

- **Did:** `be87660` added `Card` (image fallback, clamped title/description, price formatting, "Add to Cart" placeholder button) and `Loader`, two icons, and `--card-bg` / `--error-text-color` tokens for light/dark themes. `72284be` added `zustand` and the catalog store (`products: Map<Category, Product[]>`, `activeTab`, `loading`, `error`, `getProducts`, `setActiveTab`), the `createSelectors` helper, `mapProducts`, `Category`/`RawCategory` types and `CATEGORY_MAP`, and the `Catalog`, `Tabs` and `Grid` components wired into `App`; removed `useFetchProducts` (fetching moved into `getProducts`).
- **Options considered:**
  - State library: Redux Toolkit vs Zustand. Criteria: structure vs boilerplate, selective subscriptions (partial updates), immutability model, persistence middleware, store testing/reset between tests; note this pairs with the query library in Task 4 (Redux → RTK Query, Zustand → TanStack Query) without steering. Reading: `docs/state-management.md` → _Theory_ (both paths) and _Questions to weigh_.
  - Store shape and where fetching lives: separate catalog slice vs one combined store.
  - Selector API: generated per-field `use.*` selectors via `createSelectors` vs hand-written selectors passed to `useStore` vs subscribing to the whole store. Criteria: type safety, selective subscription clarity, boilerplate/maintenance. Reading: `docs/state-management.md` → Zustand guide.
- **Decision & justification:**
  - Zustand — "Chosen due to its simplicity and consistency, and because I plan to use TanStack Query in the future."
  - Catalog store shape and `getProducts` in the store — "Chose a Map for O(1) lookup of filtered products. Removed the hook because I use the Zustand store for the catalog; all the tab logic lives in the store."
  - `createSelectors` — "Using autogeneration as suggested in the Zustand docs. It gives more readability than explicit selectors. When activeTab changes, only Tabs and Grid re-render — Catalog itself stays subscribed only to loading, error and getProducts.".
- **Concepts explained:** Selective subscriptions via per-field selectors; grouping server data by category for O(1) lookup vs deriving from a flat array.
- **TODO:** -.

## 2026-12-25 — Cart store, UI, and persistence

- **Did:** Added Zustand cart store (`items` as `Map<productId, { product, quantity }>`, add/decrement/remove/clear, `isCartOpen`) with derived `selectCartTotal`/`selectCartCount` and per-product `selectProductQuantity(id)`; built `Cart`, `CartItem`, `InputNumber` and wired cart controls into `Header` and `Card`.
- **Options considered:**
  - Store shape / slices (cart item shape, what is derived). Criteria: what selectors components need, what is stored vs derived (totals/count). Reading: `docs/state-management.md` (Zustand guide).
  - Cart persistence: Zustand `persist` middleware vs custom `localStorage` sync. Criteria: where sync/rehydration lives, testability. Reading: `docs/state-management.md`.
- **Decision & justification:**
  - Cart item stores product + quantity; per-product quantity selector — "Map gives O(1) lookup by product.id. Totals and count are derived in selectors, not stored, to avoid duplicated state that can drift. Per-product quantity selector. selectProductQuantity(id) returns a primitive (number), so a card re-renders only when its own quantity changes (Object.is compares the result, not the Map). This satisfies `adding an item doesn't needlessly re-render unrelated UI`".
  - Zustand `persist` + custom serializer — "Map is not JSON-serializable natively, so the replacer tags it as { kind: 'Map', value: entries } and the reviver restores it on read. localStorage only ever sees plain JSON; the store keeps the Map API. partialize persists only items — isCartOpen and actions are not written."
- **Concepts explained:** Selective subscriptions with per-item selectors (only affected card rerenders when its quantity changes).
- **TODO:** unit tests, e2e tests.

## 2026-12-25 — Unit tests for components, stores and theme context

- **Did:** Added Vitest + RTL tests across all three layers: stores (`cart.store.test.ts` — add/decrement/remove/clear, `setCartOpen`, derived selectors `selectCartTotal`/`selectCartCount`/`selectProductQuantity`, `persist` serialization and rehydration from `localStorage`; `catalog.store.test.ts` — `setActiveTab`, `getProducts` success/loading/error and duplicate-fetch guard); theme Context (`ThemeProvider.test.tsx` — initialization from `getTheme`, `[data-theme]` on `<html>`, updates via `setTheme` + `setTheme` persistence, context consumption via `useTheme`, plus `useTheme.test.tsx` and `themeStorage.test.ts`); components (`Card`, `Header`, `Grid`, `Tabs`, `Cart`, `CartItem`, `InputNumber`, `Button`, `Loader`, `ThemeSwitcher`, `Footer`, `CatalogPage`, `App` — rendering, user interactions, store wiring, `MemoryRouter` for `Link`, image fallback, cart open/close). `pnpm test`: 21 files / 113 tests passing; `pnpm coverage`: 99.58% statements, 94.8% branches, 100% functions, 99.57% lines (above the task's thresholds); `pnpm lint` clean.
- **Options considered:** No new gated decision in this step; follows the previously logged unit-testing strategy (Vitest/RTL with stubbed `fetch`/store dependencies rather than MSW; see 2026-12-23 API layer entry).
- **Decision & justification:** Unresolved (not student's call) — no new gated decision; tests implement Feature 8 using the already logged strategy.
- **Concepts explained:** Testing store actions and derived selectors directly vs through components; wrapping `Link`-using components in `MemoryRouter`; mocking API/storage boundaries to keep tests deterministic.
- **TODO:** E2E specs (Playwright).

## 2026-12-25 — E2E scope, structure and network handling

- **Did:** Implemented four Playwright journeys against the built app (`pnpm build && pnpm preview` via `webServer`): `e2e/cart.spec.ts` (add to cart + badge, change quantity + `2 pcs`), `e2e/persistence.spec.ts` (cart survives category tab switch, cart open/close via Escape, and reload), `e2e/theme.spec.ts` (`data-theme` on `<html>` and `aria-checked` on the switch). Added `e2e/helpers.ts` and `e2e/fixtures.ts` with the fixed two-product fixture, `page.route` stub for `https://fakestoreapi.com/products`, and `addFirstToCart`, `openCart`, `expectCartCount`, `toggleTheme`. `pnpm e2e`: 4 passed; `pnpm lint` and `pnpm format` clean.
- **Options considered:**
  - Scope & structure: exactly the four Feature 9 journeys vs extending drafts with bonus cases (remove, clear all, reload as separate specs) vs one file per feature. Criteria: what Feature 9 requires, what "persists across navigation" means given there is no router in `src/App.tsx`, `localStorage` isolation between tests, duplication of locators. Reading: `docs/TASK.md` → Feature 9; `docs/README.md` → Playwright links.
  - Spec organization: POM classes vs plain specs vs a shared function helper (`e2e/helpers.ts`) with `addFirstToCart`, `openCart`, `expectCartCount`, `toggleTheme`. Criteria: number of specs/pages, tolerance for duplicated locators.
  - Network handling: `page.route` with a local product fixture vs hitting the real FakeStore API. Criteria: reproducibility of data and assertions, what the spec proves, CI reliability. Reading: `docs/README.md` → Mock APIs.
- **Decision & justification:**
  - "Feature 9 requires exactly four journeys: add to cart, change quantity, cart persists across navigation, theme toggle. Bonus cases (remove, clear all, reload) are optional and don't affect scoring. Since there is no router, 'persists across navigation' means switching category tabs and opening/closing the cart; reload is persistence (Feature 7). Covered all three aspects of state persistence across transitions."
  - "No POM classes — only 4 specs. Compromise: a shared e2e/helpers.ts with addFirstToCart, openCart, expectCartCount, toggleTheme — removes duplication without page classes."
  - "localStorage isolation: Playwright creates a new browser context per test, so no explicit localStorage.clear() is needed; test.beforeEach with page.goto('/')."
  - "page.route with a local product fixture for reproducibility: the external API may be unavailable or change prices/titles, breaking assertions; the spec tests UI logic, not API availability; no flake risk in CI. Downside: doesn't test the real fetch/integration, but that's not the goal of E2E Task 3."
- **Concepts explained:** Playwright browser context isolation; network stubbing with `page.route`; behaviour-level assertions vs integration with an external API; role-based locators.
- **TODO:** - .

## 2026-12-25 — Context-vs-store rationale (Feature 6)

- **Did:** Added the written rationale below, authored by the student.

_Why Theme Lives in Context and Cart Lives in the Store._

1. **Frequency of change**. Theme changes rarely; the cart changes often. useTheme is used only in ThemeSwitcher and Footer, and the theme value changes only on user click and is applied via data-theme on <html> in ThemeProvider.tsx:17.
2. **Context has no selective subscription.** When the ThemeContext.Provider value changes, React re-renders every consumer of that context — regardless of whether the part of the value they read actually changed. Context has no "slice subscription" mechanism: useContext(ThemeContext) returns the entire value object, and any change to it is a new reference that invalidates all subscribers.
3. **Conclusion for theme**. It changes rarely (on click), has few consumers (ThemeSwitcher, Footer), and most of the work goes into data-theme on <html> (ThemeProvider.tsx:17). The lack of selective subscription is cheap here: "re-render everyone" means re-rendering two components.
4. **Conclusion for cart** (Zustand with selectors). It changes often and has many independent consumers. Selectors return primitives - selectProductQuantity(id) (cart.store.ts:113) and selectCartCount (Header.tsx:8) and are compared with Object.is, so Header re-renders only when the count changes, and a product row re-renders only when that product's quantity changes. It is important to read through a selector rather than useCartStore() as a whole: a selector that returns a new object breaks selective subscription.
