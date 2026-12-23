# Company & Director Search

A React + TypeScript + Tailwind CSS clone of a corporate & director search experience (inspired by FileSure's search workflow), built with a 100-entry fictional Indian company/LLP dataset, async search simulation, accessible combobox dropdown, URL-synced results & filters, company detail pages, mobile full-screen search, and a side-by-side comparison tray.

> **Demo project. All data is sample data.**

## Setup

```bash
npm install
npm run dev
```

### Other Scripts

- `npm test` — Run all unit tests with Vitest
- `npm run build` — Type-check with `tsc` and build production bundle with Vite
- `npm run preview` — Preview the production build locally

## Features

- **100-entry sample dataset** ([scripts/generate-data.mjs](scripts/generate-data.mjs) → [src/data/companies.json](src/data/companies.json)):
  - Mix of Companies (`Private Limited`, `Public Limited`, `One Person Company`) and `LLP`s.
  - Fictional but format-valid 21-char CINs (state ROC code and year match `state` and `incorporationDate`), `AAA-1234` LLPINs, 10-char PANs, 15-char GSTINs (state GST code + PAN), and 8-digit DINs.
  - 37 names matching `"reli"` for pagination, shared directors across multiple boards, and `Reliance Industries Limited`, `ANI Technologies Private Limited`, and `Bhavish Aggarwal` (`Active` / `Approved`).
- **Async search & ranking** ([src/lib/search.ts](src/lib/search.ts)):
  - 300–500 ms simulated network delay, 200 ms input debounce, extra-space normalization, and 2-character minimum.
  - Partial name ranking: **prefix (1) → word-start (2) → anywhere (3)**.
  - Exact-only matching for CIN, LLPIN, PAN, GSTIN, and 8-digit DIN (partial identifiers return no match).
- **Homepage & accessible dropdown** ([src/pages/HomePage.tsx](src/pages/HomePage.tsx), [src/components/SearchBox.tsx](src/components/SearchBox.tsx)):
  - `Companies` / `Directors` radio toggle, mode-specific placeholders, clear (`×`) button, `"Try"` pills, and `localStorage` recent searches (max 5, removable).
  - Dropdown states: `"Searching…"` spinner, top 5 results with `"See all N →"`, bold purple matched text, single `"Go to company ↗"` for exact identifiers, no-match spelling advice + mode switch, `ArrowUp`/`ArrowDown`/`Enter`/`Escape` keyboard nav, click-outside close, and ARIA `combobox`/`listbox`/`option` roles.
- **Results & Detail pages** ([src/pages/SearchResultsPage.tsx](src/pages/SearchResultsPage.tsx), [src/pages/CompanyDetailPage.tsx](src/pages/CompanyDetailPage.tsx)):
  - Query, tab, status chips, filter-within-results, state, entity type, sort, and 25-per-page pagination stored in URL search params.
  - Detail page with all company fields, clickable directors showing all associated boards, and `"Company not found"` handling.
- **Mobile experience**:
  - Tapping search below `640px` opens a full-screen dialog with auto-focus and `×` close, stacked radio toggle, single-column cards, `>= 44px` tap targets, and no horizontal page scroll at `360px`.
- **Compare** ([src/context/CompareContext.tsx](src/context/CompareContext.tsx), [src/components/CompareTray.tsx](src/components/CompareTray.tsx)):
  - Select up to 3 companies from result cards, manage via a sticky bottom tray, and inspect a side-by-side table that highlights differing values and pins the field label column on mobile.

## Key Engineering Decisions

1. **Deterministic data generator**: Generating `companies.json` with a script guarantees that CIN state codes, CIN years, PANs, and GSTINs stay mathematically consistent across all 100 records.
2. **Stale-response protection (`requestIdRef`)**: Each debounced search increments a ref counter; older async responses are ignored if a newer query has already been issued.
3. **URL search params as single source of truth**: Storing filters, sort, tab, and page in `useSearchParams` makes browser Refresh and Back/Forward work reliably without duplicating state.
4. **Shared `SearchBox` with `dropdownInline`**: Reuses the exact same debounce, ranking, and keyboard logic inside the full-screen mobile dialog without duplicating components.

## What I Left Out

- **Live backend / MCA API**: All data is local sample JSON behind an async delay function.
- **Authentication / saved watchlists**: No login or server-side user accounts.
- **Automated live-browser E2E suite**: Automated Chrome DevTools verification could not connect in the build environment (`ECONNREFUSED ::1:9222`), so UI/mobile flows were verified via Vitest unit tests (`21/21` passing) and manual browser testing.

## Deploying to Vercel

`vercel.json` is already configured with an SPA rewrite so refreshing `/search` or `/company/:id` works:

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

### Option A: Vercel CLI
```bash
npm i -g vercel
vercel
vercel --prod
```

### Option B: GitHub + Vercel Dashboard
1. Push this repository to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Keep the detected **Vite** preset (`Build Command: npm run build`, `Output Directory: dist`).
4. Click **Deploy**.
