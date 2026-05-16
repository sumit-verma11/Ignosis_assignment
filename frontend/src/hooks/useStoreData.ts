import { useEffect, useRef, useState } from 'react';
import type { Viewport, StateMarkerData, ClusterItem, IndividualStore, ZoomTier } from '../types';
import { getZoomTier } from '../types';
import { makeCacheKey, cacheGet, cacheSet } from '../utils/cache';

const API = import.meta.env['VITE_API_BASE'] ?? 'http://localhost:3001';

type TierData =
  | { tier: 1; states: StateMarkerData[] }
  | { tier: 2; clusters: ClusterItem[] }
  | { tier: 3; stores: IndividualStore[] };

export interface StoreDataResult {
  data: TierData | null;
  loading: boolean;
  error: string | null;
}

export function useStoreData(viewport: Viewport | null, filters?: Record<string, string>): StoreDataResult {
  const [result, setResult] = useState<StoreDataResult>({ data: null, loading: true, error: null });
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!viewport) return;

    const tier: ZoomTier = getZoomTier(viewport.zoom);
    const { swLat, swLng, neLat, neLng, zoom } = viewport;
    const filterSuffix = Object.entries(filters ?? {}).sort().map(([k,v]) => `${k}=${v}`).join('&');
    const cacheKey = makeCacheKey(tier, swLat, swLng, neLat, neLng) + (filterSuffix ? `_${filterSuffix}` : '');

    const cached = cacheGet<TierData>(cacheKey);
    if (cached) {
      setResult({ data: cached, loading: false, error: null });
      return;
    }

    setResult((prev) => ({ ...prev, loading: true, error: null }));

    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    const params = new URLSearchParams({
      swLat: String(swLat),
      swLng: String(swLng),
      neLat: String(neLat),
      neLng: String(neLng),
      zoom:  String(zoom),
      ...filters,
    });

    const url =
      tier === 1 ? `${API}/api/states` :
      tier === 2 ? `${API}/api/clusters?${params}` :
                   `${API}/api/stores?${params}`;

    fetch(url, { signal: ctrl.signal })
      .then((r) => {
        if (!r.ok) throw new Error(`API error ${r.status}`);
        return r.json();
      })
      .then((json) => {
        let data: TierData;
        if (tier === 1) data = { tier: 1, states: json as StateMarkerData[] };
        else if (tier === 2) data = { tier: 2, clusters: json as ClusterItem[] };
        else data = { tier: 3, stores: json as IndividualStore[] };

        cacheSet(cacheKey, data);
        setResult({ data, loading: false, error: null });
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === 'AbortError') return;
        setResult({ data: null, loading: false, error: String(err) });
      });

    return () => ctrl.abort();
  }, [viewport, filters]);

  return result;
}
