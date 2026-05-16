# US Retail Locations Map

**Built by Sumit Verma** · [GitHub](https://github.com/sumit-verma11/Ignosis_assignment)

An interactive map visualizing 134k+ US retail store locations with three zoom tiers, viewport-based data fetching, server-side clustering, and live filters.

---

## How to Run

### Prerequisites
- Node.js ≥ 22

### 1. Dataset
Download the CSV and place it at:
```
backend/data/stores.csv
```

### 2. Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
On first run, the server seeds SQLite from the CSV (~15–30s for 134k rows). Subsequent starts are instant — seeding is skipped if the DB already has data.

### 3. Frontend
```bash
cd frontend
cp .env.example .env
# Set your Google Maps API key in frontend/.env:
# VITE_GOOGLE_MAPS_API_KEY=your_key_here
npm install
npm run dev
```
Open **http://localhost:5173**

---

## Environment Variables

**backend/.env**

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3001` | Express server port |
| `CSV_PATH` | `./data/stores.csv` | Path to the dataset |
| `DB_PATH` | `./data/stores.db` | SQLite database file |

**frontend/.env**

| Variable | Description |
|---|---|
| `VITE_GOOGLE_MAPS_API_KEY` | Google Maps JS API key — required, never committed |
| `VITE_API_BASE` | Backend base URL (default: `http://localhost:3001`) |

> `.env` files are git-ignored. The API key is never hardcoded in source.

---

## Tech Choices

| Layer | Choice | Reason |
|---|---|---|
| Backend | Node.js + Express + TypeScript | Straightforward, well-typed, fast to set up |
| Database | SQLite via `node:sqlite` (Node built-in) | No native compilation; lat/lng index makes viewport queries fast |
| Clustering | `supercluster` — in-memory, server-side | `getClusters()` runs in <1ms on 134k points; keeps client bundle small |
| Frontend | React + Vite + TypeScript | Fast dev experience, full type safety |
| Maps | `@vis.gl/react-google-maps` | Official React wrapper, supports custom `AdvancedMarker` HTML |

---

## API Endpoints

| Method | Endpoint | Tier | Description |
|---|---|---|---|
| GET | `/api/states` | 1 | All state aggregates, pre-computed at startup |
| GET | `/api/clusters?swLat&swLng&neLat&neLng&zoom` | 2 | Clustered markers for current viewport |
| GET | `/api/stores?swLat&swLng&neLat&neLng&status&brand&state` | 3 | Individual stores in viewport with optional filters |

---

## Architecture

### Three zoom tiers
- **Zoom ≤ 5** — one circular marker per state at its geographic centroid, showing abbreviation and store count (e.g., "CA 12k")
- **Zoom 6–11** — `supercluster` markers grouped by radius; clicking zooms into the cluster centroid
- **Zoom ≥ 12** — individual store markers with brand color and code; clicking opens a details popup

### Viewport-first fetching
Every tier 2 and tier 3 request includes the map's current `swLat/swLng/neLat/neLng`. The backend never returns the full dataset — only what is inside the visible bounds.

### Debouncing
Map `bounds_changed` events are debounced at **300ms** to avoid firing a request on every pixel of a pan gesture.

### Client-side cache
Responses are stored in a `Map` keyed by `{tier}_{roundedBounds}_{filters}`, with bounds rounded to 1 decimal degree (~11km). Panning within the same rounded bounds reuses the cached response. Cache is capped at 50 entries.

### Spatial index
SQLite has a composite index on `(latitude, longitude)`. Viewport queries use `latitude BETWEEN ? AND ? AND longitude BETWEEN ? AND ?`, returning results in under 30ms.

### Filters (server-side)
The `/api/stores` endpoint accepts optional `state`, `brand`, and `status` query params. All three are applied in the SQL `WHERE` clause and respect the current viewport bounds.

---

## Trade-offs

**Brand logo assets** — The assignment references brand logo PNGs. The provided dataset uses multi-character brand codes (`DT`, `W`, `FD`, `BCF`) rather than the single-letter `brand_initial` described in the schema. Brand markers are rendered as color-coded circles with the brand code as a placeholder. Swapping in real PNG logos would require mapping each brand code to an image and rendering it inside the marker.

**Filters on tier 2** — The supercluster index is built once at startup for all stores. Applying filters to clustered markers would require rebuilding the index per request, which is too slow at this scale. Filters currently apply to tier 3 (individual stores) only. This is documented as a known limitation.

**Tier 3 store cap** — Individual store queries are hard-capped at 500 results per viewport. At the boundary zoom (12), dense cities can hit this cap. Progressive loading or a tighter minimum zoom would resolve this.

**SQLite vs PostGIS** — SQLite's `BETWEEN` predicate with a lat/lng index is fast enough for this dataset, but a proper GiST spatial index (PostGIS) handles geographic edge cases (antimeridian, polar regions) correctly and would be the production choice.

**If I had more time** — I would implement real-time supercluster filtering by maintaining a secondary filtered index per active filter combination, add proper brand logo assets, and replace the SQLite spatial query with PostGIS for correctness at geographic boundaries.

---

## AI Usage

Built by **Sumit Verma** with Claude (AI assistant) used for code generation and scaffolding. All architectural decisions — zoom tier thresholds, supercluster on server vs client, SQLite spatial index, 300ms debounce, 1° cache rounding — were deliberate choices, documented above.
