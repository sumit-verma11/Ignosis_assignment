import { APIProvider } from '@vis.gl/react-google-maps';
import { MapView } from './components/MapView';

// API key is injected at build time from frontend/.env — never hardcoded here
const API_KEY = import.meta.env['VITE_GOOGLE_MAPS_API_KEY'] as string;

export function App() {
  if (!API_KEY) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
          fontFamily: 'system-ui',
        }}
      >
        <div
          style={{
            background: '#fef2f2',
            border: '1px solid #fca5a5',
            borderRadius: 10,
            padding: '20px 32px',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: 32, marginBottom: 10 }}>⚠️</div>
          <p style={{ color: '#b91c1c', fontSize: 15, margin: 0 }}>
            <code>VITE_GOOGLE_MAPS_API_KEY</code> is not set.
          </p>
          <p style={{ color: '#6b7280', fontSize: 13, marginTop: 6 }}>
            Copy <code>frontend/.env.example</code> → <code>frontend/.env</code> and add your key.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header
        style={{
          height: 48,
          background: '#1e3a5f',
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          padding: '0 20px',
          fontFamily: 'system-ui, sans-serif',
          fontWeight: 700,
          fontSize: 16,
          flexShrink: 0,
          gap: 10,
        }}
      >
        <span style={{ fontSize: 20 }}>🗺</span>
        US Retail Locations
      </header>

      <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
        {/* APIProvider loads the Google Maps JS SDK asynchronously */}
        <APIProvider apiKey={API_KEY} libraries={['marker']}>
          <MapView />
        </APIProvider>
      </div>
    </div>
  );
}
