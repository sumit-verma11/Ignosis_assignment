import { useEffect, useState } from 'react';

const API = import.meta.env['VITE_API_BASE'] ?? 'http://localhost:3001';
const STATUSES = ['Active', 'Closed', 'Planned'];

const STATUS_COLOR: Record<string, string> = {
  Active:  '#16a34a',
  Closed:  '#dc2626',
  Planned: '#d97706',
};

interface StateOption { state: string; abbr: string }

interface Props {
  filters: Record<string, string>;
  onChange: (filters: Record<string, string>) => void;
}

export function FilterSidebar({ filters, onChange }: Props) {
  const [open, setOpen] = useState(true);
  const [states, setStates] = useState<StateOption[]>([]);

  // Fetch state list once for the dropdown
  useEffect(() => {
    fetch(`${API}/api/states`)
      .then((r) => r.json())
      .then((data: { state: string; abbr: string }[]) => {
        const sorted = [...data].sort((a, b) => a.state.localeCompare(b.state));
        setStates(sorted);
      })
      .catch(() => {});
  }, []);

  const selectedStatus = filters['status'] ?? '';
  const selectedState  = filters['state']  ?? '';
  const brandQuery     = filters['brand']  ?? '';

  function set(key: string, val: string) {
    const next = { ...filters };
    if (val) next[key] = val;
    else delete next[key];
    onChange(next);
  }

  function toggleStatus(s: string) {
    set('status', s === selectedStatus ? '' : s);
  }

  function clearAll() { onChange({}); }

  const hasFilters = Object.keys(filters).length > 0;

  return (
    <div
      style={{
        position: 'absolute',
        top: 12,
        right: 12,
        background: 'rgba(255,255,255,0.97)',
        borderRadius: 10,
        boxShadow: '0 2px 12px rgba(0,0,0,0.15)',
        fontFamily: 'system-ui, sans-serif',
        width: open ? 210 : 'auto',
        zIndex: 10,
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 14px',
          cursor: 'pointer',
          borderBottom: open ? '1px solid #e5e7eb' : 'none',
          userSelect: 'none',
        }}
        onClick={() => setOpen((o) => !o)}
      >
        <span style={{ fontWeight: 700, fontSize: 13, color: '#111' }}>
          Filters {hasFilters && <span style={{ color: '#2563eb' }}>●</span>}
        </span>
        <span style={{ fontSize: 11, color: '#6b7280' }}>{open ? '▲' : '▼'}</span>
      </div>

      {open && (
        <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 14 }}>

          {/* State filter */}
          <div>
            <Label>State</Label>
            <select
              value={selectedState}
              onChange={(e) => set('state', e.target.value)}
              style={selectStyle}
            >
              <option value="">All states</option>
              {states.map((s) => (
                <option key={s.state} value={s.state}>
                  {s.abbr} — {capitalize(s.state)}
                </option>
              ))}
            </select>
          </div>

          {/* Brand filter */}
          <div>
            <Label>Brand code</Label>
            <input
              type="text"
              placeholder="e.g. W, DT, FD"
              value={brandQuery}
              onChange={(e) => set('brand', e.target.value)}
              style={inputStyle}
            />
          </div>

          {/* Status filter */}
          <div>
            <Label>Status</Label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {STATUSES.map((s) => (
                <label
                  key={s}
                  style={{ display: 'flex', alignItems: 'center', gap: 7, cursor: 'pointer', fontSize: 13 }}
                >
                  <input
                    type="radio"
                    name="status"
                    checked={selectedStatus === s}
                    onChange={() => toggleStatus(s)}
                    style={{ accentColor: STATUS_COLOR[s] }}
                  />
                  <span style={{ color: STATUS_COLOR[s], fontWeight: 600 }}>{s}</span>
                </label>
              ))}
            </div>
          </div>

          {hasFilters && (
            <button onClick={clearAll} style={clearBtnStyle}>
              Clear all filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ fontSize: 11, fontWeight: 600, color: '#6b7280', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
      {children}
    </div>
  );
}

function capitalize(s: string) {
  return s.replace(/\b\w/g, (c) => c.toUpperCase());
}

const selectStyle: React.CSSProperties = {
  width: '100%',
  padding: '5px 8px',
  border: '1px solid #d1d5db',
  borderRadius: 6,
  fontSize: 13,
  outline: 'none',
  background: '#fff',
  cursor: 'pointer',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '5px 8px',
  border: '1px solid #d1d5db',
  borderRadius: 6,
  fontSize: 13,
  outline: 'none',
  boxSizing: 'border-box',
};

const clearBtnStyle: React.CSSProperties = {
  background: 'none',
  border: '1px solid #d1d5db',
  borderRadius: 6,
  padding: '5px 10px',
  fontSize: 12,
  cursor: 'pointer',
  color: '#374151',
  width: '100%',
};
