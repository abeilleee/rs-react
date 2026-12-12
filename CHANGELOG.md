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
