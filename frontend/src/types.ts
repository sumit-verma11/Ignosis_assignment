export interface ViewportBounds {
  swLat: number;
  swLng: number;
  neLat: number;
  neLng: number;
}

export interface Viewport extends ViewportBounds {
  zoom: number;
}

export type ZoomTier = 1 | 2 | 3;

export function getZoomTier(zoom: number): ZoomTier {
  if (zoom <= 5) return 1;
  if (zoom <= 11) return 2;
  return 3;
}

// API response types
export interface StateMarkerData {
  state: string;
  abbr: string;
  count: number;
  lat: number;
  lng: number;
  label?: string;
}

export interface StoreData {
  id: string;
  brand_initial: string;
  city: string;
  state: string;
  status: string;
  type?: string;
}

export type ClusterItem =
  | { type: 'cluster'; id: number; lat: number; lng: number; count: number; clusterId: number }
  | { type: 'point'; id: string; lat: number; lng: number; store: StoreData };

export interface IndividualStore {
  id: string;
  brand_initial: string;
  latitude: number;
  longitude: number;
  state: string;
  city: string;
  status: string;
  type?: string;
}
