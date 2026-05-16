import { AdvancedMarker } from '@vis.gl/react-google-maps';
import { formatCount } from '../utils/brand';
import type { ClusterItem } from '../types';

interface Props {
  item: ClusterItem;
  onClick?: (item: ClusterItem) => void;
}

// Size scales slightly with count but stays uniform dark — matching reference UI
function clusterSize(count: number): number {
  if (count >= 500) return 52;
  if (count >= 100) return 44;
  if (count >= 10)  return 38;
  return 32;
}

export function ClusterMarker({ item, onClick }: Props) {
  if (item.type === 'cluster') {
    const size = clusterSize(item.count);

    return (
      <AdvancedMarker position={{ lat: item.lat, lng: item.lng }} onClick={() => onClick?.(item)}>
        <div
          style={{
            background: '#1f2937',   // uniform dark, matching video
            color: '#ffffff',
            borderRadius: '50%',
            width: size,
            height: size,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: size < 40 ? 12 : 13,
            fontFamily: 'system-ui, sans-serif',
            boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
            cursor: 'pointer',
          }}
        >
          {formatCount(item.count)}
        </div>
      </AdvancedMarker>
    );
  }

  // Individual point within cluster tier — small red dot (matching reference UI)
  return (
    <AdvancedMarker position={{ lat: item.lat, lng: item.lng }} onClick={() => onClick?.(item)}>
      <div
        style={{
          background: '#ef4444',
          borderRadius: '50%',
          width: 10,
          height: 10,
          boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
          cursor: 'pointer',
          border: '1.5px solid #fff',
        }}
      />
    </AdvancedMarker>
  );
}
