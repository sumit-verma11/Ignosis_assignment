import { useEffect, useRef, useState } from 'react';
import { useMap } from '@vis.gl/react-google-maps';
import type { Viewport } from '../types';

// Debounces bounds_changed so we don't fire a network request on every pixel of a pan.
// 300ms is the sweet spot between feeling responsive and avoiding request storms.
export function useMapBounds(debounceMs = 300): Viewport | null {
  const map = useMap();
  const [viewport, setViewport] = useState<Viewport | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!map) return;

    const update = () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        const bounds = map.getBounds();
        const zoom = map.getZoom();
        if (!bounds || zoom === undefined) return;

        const ne = bounds.getNorthEast();
        const sw = bounds.getSouthWest();
        setViewport({
          neLat: ne.lat(),
          neLng: ne.lng(),
          swLat: sw.lat(),
          swLng: sw.lng(),
          zoom,
        });
      }, debounceMs);
    };

    // Fire once immediately after map is ready
    update();

    const listener = map.addListener('bounds_changed', update);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      google.maps.event.removeListener(listener);
    };
  }, [map, debounceMs]);

  return viewport;
}
