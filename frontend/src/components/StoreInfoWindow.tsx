import { InfoWindow } from '@vis.gl/react-google-maps';
import { getBrandColor, brandLabel } from '../utils/brand';
import type { IndividualStore } from '../types';

interface Props {
  store: IndividualStore;
  onClose: () => void;
}

const STATUS_COLOR: Record<string, string> = {
  Active:  '#16a34a',
  Closed:  '#dc2626',
  Planned: '#d97706',
};

export function StoreInfoWindow({ store, onClose }: Props) {
  const brandColor = getBrandColor(store.brand_initial);
  const statusColor = STATUS_COLOR[store.status] ?? '#6b7280';

  return (
    <InfoWindow
      position={{ lat: store.latitude, lng: store.longitude }}
      onCloseClick={onClose}
      pixelOffset={[0, -20]}
    >
      <div style={{ fontFamily: 'system-ui, sans-serif', minWidth: 180, padding: '4px 2px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
          <div
            style={{
              background: brandColor,
              color: '#fff',
              width: 36,
              height: 36,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: 18,
              flexShrink: 0,
            }}
          >
            {store.brand_initial.slice(0, 2)}
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, color: '#111' }}>
              {store.brand_initial}
            </div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: statusColor,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
              }}
            >
              {store.status}
            </div>
          </div>
        </div>

        <table style={{ fontSize: 13, color: '#374151', borderCollapse: 'collapse', width: '100%' }}>
          <tbody>
            {/* Address: CSV provides city + state (no street address in dataset) */}
            <Row label="Address" value={`${capitalize(store.city)}, ${store.state.toUpperCase()}`} />
            <Row label="Lat / Lng" value={`${store.latitude.toFixed(5)}, ${store.longitude.toFixed(5)}`} />
            {store.type && <Row label="Type" value={store.type} />}
          </tbody>
        </table>
      </div>
    </InfoWindow>
  );
}

function capitalize(s: string) {
  return s.replace(/\b\w/g, (c) => c.toUpperCase());
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <tr>
      <td style={{ color: '#9ca3af', paddingRight: 8, paddingBottom: 3, whiteSpace: 'nowrap' }}>
        {label}
      </td>
      <td style={{ fontWeight: 500 }}>{value}</td>
    </tr>
  );
}
