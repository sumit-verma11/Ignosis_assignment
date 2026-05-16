import Supercluster, { type ClusterFeature, type PointFeature } from 'supercluster';
import type { Store } from './types';

type StoreProps = Pick<Store, 'id' | 'brand_initial' | 'city' | 'state' | 'status' | 'type'>;

let index: Supercluster<StoreProps>;

// Supercluster index held in memory for the process lifetime.
// getClusters() on 134k points runs in ~1ms — much faster than a DB round-trip.
export function buildClusterIndex(stores: Store[]): void {
  console.log(`Building supercluster index for ${stores.length} stores…`);

  const points: PointFeature<StoreProps>[] = stores.map((s) => ({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [s.longitude, s.latitude] },
    properties: {
      id: s.id,
      brand_initial: s.brand_initial,
      city: s.city,
      state: s.state,
      status: s.status,
      type: s.type,
    },
  }));

  index = new Supercluster<StoreProps>({
    radius: 60,
    maxZoom: 16,
    minZoom: 0,
  });

  index.load(points);
  console.log('Supercluster index ready.');
}

export type ClusterResult =
  | { type: 'cluster'; id: number; lat: number; lng: number; count: number; clusterId: number }
  | { type: 'point'; id: string; lat: number; lng: number; store: StoreProps };

export function getClusters(
  swLng: number,
  swLat: number,
  neLng: number,
  neLat: number,
  zoom: number
): ClusterResult[] {
  if (!index) return [];

  const features = index.getClusters([swLng, swLat, neLng, neLat], Math.round(zoom));

  return features.map((f): ClusterResult => {
    const [lng, lat] = f.geometry.coordinates;

    if ((f.properties as ClusterFeature<StoreProps>['properties']).cluster) {
      const cp = f.properties as ClusterFeature<StoreProps>['properties'];
      return {
        type: 'cluster',
        id: cp.cluster_id,
        lat,
        lng,
        count: cp.point_count,
        clusterId: cp.cluster_id,
      };
    }

    const pp = f.properties as StoreProps;
    return {
      type: 'point',
      id: String(f.id ?? pp.id),
      lat,
      lng,
      store: pp,
    };
  });
}
