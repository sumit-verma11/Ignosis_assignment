import { AdvancedMarker } from '@vis.gl/react-google-maps';
import { formatCount } from '../utils/brand';
import type { StateMarkerData } from '../types';

interface Props {
  data: StateMarkerData;
  onClick?: (state: StateMarkerData) => void;
}

export function StateMarker({ data, onClick }: Props) {
  return (
    <AdvancedMarker
      position={{ lat: data.lat, lng: data.lng }}
      onClick={() => onClick?.(data)}
    >
      <div
        style={{
          background: '#ffffff',
          color: '#1a1a1a',
          borderRadius: '50%',
          width: 68,
          height: 68,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 2px 8px rgba(0,0,0,0.22)',
          cursor: 'pointer',
          border: '1.5px solid #e5e7eb',
          lineHeight: 1.25,
          textAlign: 'center',
          fontFamily: 'system-ui, sans-serif',
          userSelect: 'none',
        }}
      >
        <span style={{ fontSize: 15, fontWeight: 700 }}>{data.abbr}</span>
        <span style={{ fontSize: 11, fontWeight: 500, color: '#4b5563' }}>
          {formatCount(data.count)}
        </span>
      </div>
    </AdvancedMarker>
  );
}
