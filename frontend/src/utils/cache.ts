// Rounding bounds to 1 decimal place (≈11km) means panning less than that
// reuses the cached response instead of firing a new request.
const ROUND = 1;

function round(n: number): number {
  return Math.round(n * 10 ** ROUND) / 10 ** ROUND;
}

export function makeCacheKey(
  tier: number,
  swLat: number,
  swLng: number,
  neLat: number,
  neLng: number
): string {
  return `${tier}_${round(swLat)}_${round(swLng)}_${round(neLat)}_${round(neLng)}`;
}

const store = new Map<string, unknown>();

export function cacheGet<T>(key: string): T | undefined {
  return store.get(key) as T | undefined;
}

export function cacheSet<T>(key: string, value: T): void {
  // Keep at most 50 entries to avoid memory bloat
  if (store.size >= 50) {
    const firstKey = store.keys().next().value;
    if (firstKey !== undefined) store.delete(firstKey);
  }
  store.set(key, value);
}
