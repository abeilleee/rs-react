# Decision log — Weather Dashboard (Task 1)

## 2026-12-11 — Initial layout scaffold (header/main/footer) and base styles

- **Did:** Added global CSS reset and Inter font (`src/index.css`, Google Fonts in `index.html`), favicon (`public/favicon.ico`). Created `Header`, `Footer`, `SearchBar` with CSS Modules and barrel exports. Composed them in `App.tsx`.
- **Options considered:** Global CSS vs. CSS Modules; barrels vs. direct imports.
- **Decision & justification:**
  - **CSS Modules** — scoped styles, no class collisions, explicit per-component dependency.
  - **Barrels** — shorter imports.
- **Concepts explained:** CSS Modules; barrels and their trade-offs.
- **TODO:** replace `SearchBar` placeholder with real search.
