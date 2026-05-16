# US Retail Locations Map

**Built by Sumit Verma** · [GitHub](https://github.com/sumit-verma11/Ignosis_assignment)

An interactive map visualizing 134k+ US retail store locations across three zoom tiers, with viewport-based data fetching, server-side clustering, and live filters.

## Features

- **Country view** — one marker per state showing total store count
- **Regional view** — clustered markers; click to zoom in
- **Street view** — individual store markers with brand details; click for popup
- **Filters** — filter by state, brand code, and status (applied server-side)
- Viewport-based fetching — only data visible on screen is ever sent to the client
- 300ms debounce + client-side cache to avoid redundant requests

## Tech Stack

| Layer | Choice |
|---|---|
| Backend | Node.js + Express + TypeScript |
| Database | SQLite (`node:sqlite` built-in, no native deps) |
| Clustering | `supercluster` — in-memory index on the server |
| Frontend | React + Vite + TypeScript |
| Maps | `@vis.gl/react-google-maps` |

## Getting Started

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

First run seeds SQLite from the CSV (takes ~15–30s for 134k rows). Subsequent starts are instant.

### 3. Frontend

```bash
cd frontend
cp .env.example .env
# Add your Google Maps API key to .env:
# VITE_GOOGLE_MAPS_API_KEY=your_key_here
npm install
npm run dev
```

Open **http://localhost:5173**

## Environment Variables

**backend/.env**

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3001` | Server port |
| `CSV_PATH` | `./data/stores.csv` | Dataset location |
| `DB_PATH` | `./data/stores.db` | SQLite file path |

**frontend/.env**

| Variable | Description |
|---|---|
| `VITE_GOOGLE_MAPS_API_KEY` | Google Maps JS API key (required) |
| `VITE_API_BASE` | Backend URL (default: `http://localhost:3001`) |

> Do not commit `.env` files.

## API

| Endpoint | Description |
|---|---|
| `GET /api/states` | All state aggregates (pre-computed at startup) |
| `GET /api/clusters?swLat&swLng&neLat&neLng&zoom` | Clustered stores for current viewport |
| `GET /api/stores?swLat&swLng&neLat&neLng&status&brand&state` | Individual stores in viewport with optional filters |

## Architecture Notes

**Supercluster on the server** — all 134k points are indexed at startup. `getClusters()` runs in under 1ms per request, keeping the client bundle small.

**SQLite for tier 3** — a `latitude BETWEEN ? AND ?` query against a composite lat/lng index returns viewport results in under 30ms.

**Client cache** — results are stored in a Map keyed by `{tier}_{roundedBounds}_{filters}`, rounded to 1 decimal degree (~11km). Prevents re-fetching on small pans.

## Trade-offs

- **No real brand logos** — brand codes are rendered as colored circles. Swapping in actual PNGs would just require an image lookup by brand code.
- **Filters don't apply to tier 2 clusters** — the supercluster index is built once for all stores. Filtering clusters correctly would require rebuilding the index per filter combination, which is too slow to do on-demand at this scale.
- **Tier 3 capped at 500 stores** — prevents overwhelming the map at lower zoom boundaries. Progressive loading or a tighter zoom threshold would fix this.
- **SQLite vs PostGIS** — SQLite's `BETWEEN` predicate is fast enough here, but a proper GiST spatial index (PostGIS) handles edge cases like antimeridian wrapping correctly.

## AI Usage

Built by **Sumit Verma** with Claude (AI assistant) used for code generation and scaffolding. All architectural decisions — zoom tier thresholds, supercluster vs MarkerClusterer, SQLite vs in-memory, debounce value, cache strategy — were made deliberately and are documented above.
