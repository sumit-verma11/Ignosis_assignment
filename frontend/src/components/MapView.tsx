import { useCallback, useState } from 'react';
import { Map, useMap } from '@vis.gl/react-google-maps';
import { useMapBounds } from '../hooks/useMapBounds';
import { useStoreData } from '../hooks/useStoreData';
import { StateMarker } from './StateMarker';
import { ClusterMarker } from './ClusterMarker';
import { StoreMarker } from './StoreMarker';
import { StoreInfoWindow } from './StoreInfoWindow';
import { FilterSidebar } from './FilterSidebar';
import { getZoomTier } from '../types';
import type { IndividualStore, ClusterItem, StateMarkerData } from '../types';

const MAP_ID = 'retail-map-id';
const DEFAULT_CENTER = { lat: 39.5, lng: -98.35 };
const DEFAULT_ZOOM   = 4;

// Inner component lives inside <Map> so useMap() resolves correctly
function MapContent({
  filters,
  onFilterChange,
}: {
  filters: Record<string, string>;
  onFilterChange: (f: Record<string, string>) => void;
}) {
  const map = useMap();
  const viewport = useMapBounds(300);
  const { data, loading, error } = useStoreData(viewport, filters);
  const [selectedStore, setSelectedStore] = useState<IndividualStore | null>(null);

  const tier = viewport ? getZoomTier(viewport.zoom) : 1;

  const handleClusterClick = useCallback(
    (item: ClusterItem) => {
      if (!map) return;
      if (item.type === 'cluster') {
        // Zoom into the cluster centroid so it expands on next render
        map.setZoom((map.getZoom() ?? 6) + 3);
        map.panTo({ lat: item.lat, lng: item.lng });
      } else if (item.store) {
        setSelectedStore({
          id: item.id as string,
          brand_initial: item.store.brand_initial,
          latitude: item.lat,
          longitude: item.lng,
          state: item.store.state,
          city: item.store.city,
          status: item.store.status,
          type: item.store.type,
        });
      }
    },
    [map]
  );

  const handleStateClick = useCallback(
    (state: StateMarkerData) => {
      if (!map) return;
      map.setZoom(7);
      map.panTo({ lat: state.lat, lng: state.lng });
    },
    [map]
  );

  // Determine whether the current viewport has no results after loading
  const isEmpty =
    !loading &&
    !error &&
    data !== null &&
    ((data.tier === 1 && data.states.length === 0) ||
      (data.tier === 2 && data.clusters.length === 0) ||
      (data.tier === 3 && data.stores.length === 0));

  return (
    <>
      {/* --- Tier 1: one marker per state --- */}
      {data?.tier === 1 &&
        data.states.map((s) => (
          <StateMarker key={s.state} data={s} onClick={handleStateClick} />
        ))}

      {/* --- Tier 2: supercluster markers --- */}
      {data?.tier === 2 &&
        data.clusters.map((c) => (
          <ClusterMarker
            key={c.type === 'cluster' ? `cl-${c.id}` : `pt-${c.id}`}
            item={c}
            onClick={handleClusterClick}
          />
        ))}

      {/* --- Tier 3: individual stores --- */}
      {data?.tier === 3 &&
        data.stores.map((s) => (
          <StoreMarker
            key={s.id}
            store={s}
            selected={selectedStore?.id === s.id}
            onClick={setSelectedStore}
          />
        ))}

      {selectedStore && tier === 3 && (
        <StoreInfoWindow store={selectedStore} onClose={() => setSelectedStore(null)} />
      )}

      {/* --- Status bar (top-left) --- */}
      <StatusBar tier={tier} loading={loading} />

      {/* --- Error banner --- */}
      {error && <ErrorBanner message={error} />}

      {/* --- Empty state --- */}
      {isEmpty && <EmptyState tier={tier} hasFilters={Object.keys(filters).length > 0} />}

      {/* --- Filter sidebar (top-right) --- */}
      <FilterSidebar filters={filters} onChange={onFilterChange} />
    </>
  );
}

export function MapView() {
  const [filters, setFilters] = useState<Record<string, string>>({});

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <Map
        style={{ width: '100%', height: '100%' }}
        defaultCenter={DEFAULT_CENTER}
        defaultZoom={DEFAULT_ZOOM}
        mapId={MAP_ID}
        gestureHandling="greedy"
        disableDefaultUI={false}
      >
        <MapContent filters={filters} onFilterChange={setFilters} />
      </Map>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Small presentational sub-components
// ---------------------------------------------------------------------------

function StatusBar({ tier, loading }: { tier: 1 | 2 | 3; loading: boolean }) {
  const label =
    tier === 1 ? 'Country view — click a state to zoom in' :
    tier === 2 ? 'Regional view — click a cluster to zoom in' :
                 'Street view — click a store for details';

  return (
    <div
      style={{
        position: 'absolute',
        top: 12,
        left: 12,
        background: 'rgba(255,255,255,0.92)',
        borderRadius: 8,
        padding: '6px 12px',
        fontSize: 12,
        fontWeight: 600,
        fontFamily: 'system-ui, sans-serif',
        color: '#374151',
        boxShadow: '0 1px 4px rgba(0,0,0,0.15)',
        pointerEvents: 'none',
        display: 'flex',
        alignItems: 'center',
        gap: 8,
      }}
    >
      {label}
      {loading && (
        <span style={{ color: '#6b7280', fontWeight: 400 }}>· loading…</span>
      )}
    </div>
  );
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 24,
        left: '50%',
        transform: 'translateX(-50%)',
        background: '#fef2f2',
        border: '1px solid #fca5a5',
        color: '#b91c1c',
        borderRadius: 8,
        padding: '8px 16px',
        fontSize: 13,
        fontFamily: 'system-ui, sans-serif',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        maxWidth: 400,
        textAlign: 'center',
      }}
    >
      Failed to load data: {message}
    </div>
  );
}

function EmptyState({ tier, hasFilters }: { tier: 1 | 2 | 3; hasFilters: boolean }) {
  const msg =
    tier === 1
      ? 'No state data available.'
      : hasFilters
      ? 'No stores match the current filters in this area.'
      : 'No stores found in this area.';

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 24,
        left: '50%',
        transform: 'translateX(-50%)',
        background: 'rgba(255,255,255,0.95)',
        border: '1px solid #e5e7eb',
        color: '#374151',
        borderRadius: 8,
        padding: '8px 16px',
        fontSize: 13,
        fontFamily: 'system-ui, sans-serif',
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
        pointerEvents: 'none',
      }}
    >
      {msg}
    </div>
  );
}
