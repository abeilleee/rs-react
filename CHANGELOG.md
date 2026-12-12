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