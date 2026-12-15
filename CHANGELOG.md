# Decision log — Weather Dashboard (Task 1)

## 2026-12-11 — Initial layout scaffold (header/main/footer) and base styles

- **Did:** Added global CSS reset and Inter font (`src/index.css`, Google Fonts in `index.html`), favicon (`public/favicon.ico`). Created `Header`, `Footer`, `SearchBar` with CSS Modules and barrel exports. Composed them in `App.tsx`.
- **Options considered:** Global CSS vs. CSS Modules; barrels vs. direct imports.
- **Decision & justification:**
  - **CSS Modules** — scoped styles, no class collisions, explicit per-component dependency.
  - **Barrels** — shorter imports.
- **Concepts explained:** CSS Modules; barrels and their trade-offs.
- **TODO:** replace `SearchBar` placeholder with real search.

## 2026-12-12 — API layer, error handling, types

- **Did:** Added `api.ts` (`searchTargetLocation`, `getLocationWeather` with `AbortSignal`), `HttpError` class, `getErrorMsg` mapper (AbortError/TimeoutError/HttpError/TypeError), and shared types (`SavedLocation`, `LocationResult`, `LocationResponse`, `WeatherResponse` with `apparent_temperature`, `uv_index`, `relative_humidity_2m`, `cloud_cover`).
- **Options considered:**
  - Error handling: throw `HttpError` vs return `{ error }` union. Criteria: how to distinguish HTTP failures from network/abort.
  - Fetch lifecycle: `AbortController` + `signal` vs ignore-stale flag. Criteria: cleanup correctness and cancelling in-flight requests instead of letting them complete.
  - `getErrorMsg` return type: `string` vs `string | null`. Criteria: whether abort is an error.
- **Decision & justification:**
  - **`HttpError` (throw)** — `fetch` doesn't reject on HTTP errors, so `!response.ok` is turned into a thrown `HttpError`; `instanceof HttpError` in `getErrorMsg` then cleanly separates HTTP failures from network/abort errors.
  - **`AbortController` + `signal`** — actually cancels in-flight requests instead of just ignoring stale responses.
  - **`getErrorMsg` returns `string | null`** — `AbortError` is a real cancellation, not an error, so it maps to `null`.
- **Concepts explained:** `AbortController`/`AbortSignal` for fetch cleanup; `DOMException` `AbortError` vs `TimeoutError`;

## 2026-12-12 — Unit tests for api layer and getErrorMsg

- **Did:** Added Vitest tests for `searchTargetLocation` / `getLocationWeather` (URL building, `count=1`, `current` fields, `temperature_unit` metric/imperial, `AbortSignal` passthrough, `HttpError` on non-ok) and `getErrorMsg` (AbortError → null, TimeoutError → message, other DOMException → generic, HttpError → status message, TypeError → network message, unknown → generic). External calls mocked via `vi.stubGlobal('fetch', vi.fn())`, cleaned up with `vi.unstubAllGlobals()` / `vi.restoreAllMocks()`.
- **Options considered:**
  - Mocking strategy: `vi.stubGlobal('fetch')` vs `vi.mock('@/api/api')` vs MSW. Criteria: no real network, control over response shape, cleanup between tests.
  - Assertion style: URL parsing (`new URL(calledUrl)`) vs string `toContain`. Criteria: robustness to param order.
- **Decision & justification:** `vi.stubGlobal('fetch')` + `new URL(...)` — full control over the mocked response and robust URL assertions independent of query-param order; `unstubAllGlobals`/`restoreAllMocks` keep tests isolated. (Feature 8: all external calls mocked, no real network.)
- **Concepts explained:** `vi.stubGlobal` / `vi.unstubAllGlobals` lifecycle; `Response` constructor for mock responses; `new URL(...)` for asserting query params; `AbortSignal` identity check via `expect.objectContaining`; testing that thrown errors are `HttpError` with `status`.

## 2026-12-13 — Search flow: controlled input, fetch lifecycle, result states

- **Did:** Wired `SearchBar` (controlled input via `useState`, units selector) to a new `useLocationWeather` hook that geocodes, fetches weather and drives a `idle → loading → success/error/empty` status. Added result UI (`Section`, `Placeholder`, `ErrorMessage`, `WeatherCard`, `WeatherCardSkeleton`), `UnitsSelector`, description/temperature mapping utils and layout CSS. `Save` and the saved-locations section are still placeholders.
- **Options considered:**
  - Custom-hook boundary: extract `useLocationWeather` vs keep the fetch logic inline in `App`. Criteria: component size and composition, testability, reuse. Reading: `docs/hooks.md` → _Custom Hooks_.
  - Effect cleanup: `AbortController` vs an ignore-stale `requestId` vs both. Criteria: cancelling in-flight requests, ignoring late responses, no state updates after unmount, no duplicate requests. Reading: `docs/hooks.md` → _Basic Hooks_ (`useEffect`).
  - Reviewed with `/review`: findings reported on coverage, state reset on empty input, type layering, dead code and a11y.
- **Decision & justification:** Extracted the logic into `useLocationWeather` to **take load off `App`**, keeping `App` a composition of components. Kept both cleanup mechanisms — `abort` cancels the network request, `requestId` discards a late stale response.
- **Concepts explained:** what `AbortController` cancels vs what a request id guards against; modelling status as one discriminated union (`idle | loading | success | error | empty`) instead of separate flags.
- **TODO:** Add tests.

## 2026-12-13 — Error Boundary (root) + header test trigger

- **Did:** `ErrorBoundary` (class component) wrapping `<App/>` in `main.tsx`, with a `Try again` button that resets `hasError` and re-mounts children. Fallback shows a generic "Something went wrong" via `StateMessage` and message; error details (`componentStack`) are logged to the console in `componentDidCatch`. `ErrorTriggerButton` renders in `Header` and throws during render when clicked.
- **Options considered:** Where the boundary sits (root vs per-section vs mixed) — criteria: blast radius, what stays usable after a failure, simplicity. Recovery (reset state / reload page / remount via `key`) — criteria: does a re-render actually recover, UX, simplicity. Logging vs surfacing (console-only / show `error.message` in UI / generic message + console details) — criteria: dev diagnostics, not leaking internals, clear UX. Reading: `docs/README.md` → Error Boundary → React docs.
- **Decision & justification:** Root boundary wrapping the whole app to catch errors everywhere. `Try again` resets boundary state so children re-mount (the throwing trigger's state resets too, so recovery works). Log details to the console for the developer.
- **Concepts explained:** Error boundaries catch errors thrown during render/lifecycle, not in event handlers — so the trigger must throw during render, not inside `onClick`. Root-only boundary blanks the whole screen on failure (accepted trade-off). Boundary logging is expected here even though fetch errors keep the console clean.

## 2026-12-13 — Tests for Error Boundary

- **Did:** Added `ErrorBoundary.test.tsx`: clicking the trigger shows the fallback and hides the child; `Try again` restores the child; the error is asserted as logged via a `console.error` spy.
- **Options considered:** (A) user-visible behavior only; (B) user-visible + assert the error is logged; (C) assert internal `state.hasError`. Criteria: behavior vs implementation detail; whether the task requires logging; robustness to refactor. Reading: `docs/README.md` → Testing → Vitest / RTL.
- **Decision & justification:** Strategy B — test user-visible behavior and also that the error is logged, because Feature 7 explicitly requires "the error is logged"; otherwise `componentDidCatch` stays uncovered and a logging regression would go unnoticed.
- **Concepts explained:** asserting behavior through roles (`alert`, buttons) with `userEvent`; spying on `console.error` and silencing React's own error output; why the test must click the trigger (the throw happens on re-render, not on first mount); `Try again` re-mounts a fresh trigger whose `useState` is back to `false`.

## 2026-12-14 — implement `useLocalStorage` hook + tests

- **Did:** Extracted localStorage logic from `useSavedLocations` into a standalone generic `useLocalStorage<T>`. Added `useLocalStorage.test.ts`.
- **Options considered:** (A) keep the logic inline in `useSavedLocations`; (B) extract a standalone `useLocalStorage<T>` + tests; (C) extract but test only through the parent. Criteria: reusability, whether storage quirks are reachable through the parent, refactor robustness.
- **Decision & justification:** B — the hook has its own contract (`try/catch` on both `getItem`/`setItem`, `raw === null` check so stored `null` survives) and is reusable beyond saved locations; isolated tests lock that contract instead of contriving parent state.
- **Concepts explained:** why a custom hook is justified when it owns state/effects or wraps an external resource (storage, network, timers), while pure transformations stay functions; `beforeEach(localStorage.clear())` is mandatory in jsdom (storage persists between tests); `vi.restoreAllMocks()` restores `Storage.prototype` spies, but `vi.mock` is module-level and not restored by it; `JSON.parse('null') === null`, so the hook checks `raw === null`, not `!raw`; the lazy `useState` initializer runs once, so a `key` change writes under the new key but does not re-read — documented by a test.

## 2026-12-14 — Saved locations: reducer + useSavedLocations + per-item fetch lifecycle

- **Did:** Implemented the saved-locations collection with a pure reducer (savedLocationsReducer) and a useSavedLocations hook that wires it to useLocalStorage and exposes add, remove, clear, refetch, onFetchSuccess, onFetchError, and locations. Added SavedLocationItem (per-item useEffect that fetches weather when status === 'loading', with AbortController cleanup) and SavedLocationItemSkeleton for the loading state. App now renders the saved-locations section with an empty-state message, a “Clear all” action, and a list of SavedLocationItems.
- **Options considered:**
- State tool: useReducer vs useState for the collection + per-item idle → loading → success/error lifecycle. Criteria: number of distinct transitions, whether update logic stays pure and testable, readability when several actions touch the same item.
- Reducer boundary: one reducer for the whole collection (including per-item fetch transitions) vs separate state per item. Criteria: single source of truth, testability, how refetch/success/error are dispatched.
- Persistence wiring: useLocalStorage inside the reducer hook vs a separate effect in App. Criteria: reuse, keeping App a composition of components, one place that owns storage.
- Per-item fetching: useEffect inside each SavedLocationItem (keyed on location.status) vs a central effect in useSavedLocations that watches all loading items. Criteria: cleanup locality, aborting on unmount/remove, avoiding duplicate requests.
- Initial state from storage: useReducer(reducer, initialArg) with parseSavedLocations(stored) vs lazy useState + hydration effect. Criteria: no flash of empty list, no extra render, resilience to malformed stored data.
  ID generation: crypto.randomUUID() at add time vs IDs from the API/search result. Criteria: uniqueness for the same city saved twice, no reliance on API fields.
- **Decision & justification:** - useReducer — the collection has several distinct transitions (ADD, REMOVE, CLEAR_ALL, FETCH_START, FETCH_SUCCESS, FETCH_ERROR) that all touch the same array; a pure reducer keeps each transition explicit, testable in isolation, and avoids a pile of setState updaters in the hook. FETCH_SUCCESS/FETCH_ERROR guard on location.status === 'loading' so a late response for an already-refetched or removed item is ignored.
- useLocalStorage inside useSavedLocations — persistence is an implementation detail of the hook, App stays declarative, and the storage contract (try/catch, raw === null) lives in one reusable place (already tested separately)
- useEffect per SavedLocationItem — the effect runs only while location.status === 'loading', aborts via AbortController on cleanup (unmount or status change), and reports back through onFetchSuccess/onFetchError
- crypto.randomUUID() — the same city can be saved twice; a generated id keeps REMOVE/REFETCH unambiguous without depending on API fields.
- **Concepts explained:** useReducer as a pure (state, action) => state function and why that makes transitions unit-testable without React; dispatching by id and guarding transitions on the current status to ignore stale responses; useCallback for stable handler identities passed to useEffect dependencies; AbortController cleanup in a per-item effect; crypto.randomUUID() availability; lazy initial state vs hydration effect.

## 2026-12-15 — Unit tests for App and UI components

- **Did:** Added Vitest/RTL tests for `App` (idle/loading/error/empty/success states, saved-locations rendering, clear action, search callback) and for `Button`, `ErrorTriggerButton`, `Footer`, `Header`, `Section`, `StateMessage`, and `SavedLocationItemSkeleton`. Updated `vite.config.ts` to exclude `src/**/index.ts` barrel files from coverage.
- **Options considered:** `App` test isolation: mock hooks/child components to exercise App's composition and state branches vs. render the full tree. Component tests: assert user-visible behavior (roles/text/interaction) vs. implementation details (internal state/class structure). Not discussed in this session; choices are inferred from the staged code.
- **Decision & justification:** Tests was added for the remaining components; component queries prefer accessible roles (getByRole) with container.querySelector only for structural elements without a role, hooks use renderHook, async edges use manually controlled promises, App is tested with mocked children/hooks per WeatherState branch.
- **Concepts explained:** None in this session.
