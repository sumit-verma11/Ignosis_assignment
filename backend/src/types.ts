export interface Store {
  id: string;
  brand_initial: string;
  latitude: number;
  longitude: number;
  state: string;
  city: string;
  status: string;
  type?: string;
  channel?: string;
}

export interface ViewportQuery {
  swLat: number;
  swLng: number;
  neLat: number;
  neLng: number;
  zoom: number;
}

export interface StateCount {
  state: string;
  abbr: string;
  count: number;
  lat: number;
  lng: number;
}

export interface ClusterFeature {
  type: 'cluster' | 'point';
  id: number | string;
  lat: number;
  lng: number;
  count?: number;
  store?: Pick<Store, 'id' | 'brand_initial' | 'city' | 'state' | 'status' | 'type'>;
}
