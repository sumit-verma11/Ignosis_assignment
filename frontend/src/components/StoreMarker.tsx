import { AdvancedMarker } from '@vis.gl/react-google-maps';
import { getBrandColor } from '../utils/brand';
import type { IndividualStore } from '../types';

interface Props {
  store: IndividualStore;
  selected: boolean;
  onClick: (store: IndividualStore) => void;
}

// Outer ring color encodes status — matches the thin colored border seen in the reference
const STATUS_RING: Record<string, string> = {
  Active:  '#22c55e',
  Closed:  '#ef4444',
  Planned: '#f59e0b',
};

export function StoreMarker({ store, selected, onClick }: Props) {
  const innerColor = getBrandColor(store.brand_initial);
  const ringColor  = STATUS_RING[store.status] ?? '#d1d5db';
  const outerSize  = selected ? 52 : 44;
  const innerSize  = outerSize - 8;  // 4px ring all around

  return (
    <AdvancedMarker
      position={{ lat: store.latitude, lng: store.longitude }}
      onClick={() => onClick(store)}
      zIndex={selected ? 100 : 1}
    >
      {/* White outer ring with status-colored shadow — logo marker style from video */}
      <div
        style={{
          background: '#ffffff',
          borderRadius: '50%',
          width: outerSize,
          height: outerSize,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: selected
            ? `0 0 0 3px ${ringColor}, 0 4px 14px rgba(0,0,0,0.35)`
            : `0 0 0 2px ${ringColor}, 0 2px 6px rgba(0,0,0,0.2)`,
          cursor: 'pointer',
          transition: 'all 0.15s ease',
        }}
      >
        {/* Brand-colored inner circle — placeholder for the logo image */}
        <div
          style={{
            background: innerColor,
            borderRadius: '50%',
            width: innerSize,
            height: innerSize,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ffffff',
            fontWeight: 800,
            fontSize: selected ? 13 : 11,
            fontFamily: 'system-ui, sans-serif',
            letterSpacing: '-0.3px',
          }}
        >
          {store.brand_initial.slice(0, 2)}
        </div>
      </div>
    </AdvancedMarker>
  );
}
