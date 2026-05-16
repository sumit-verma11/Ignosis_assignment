import { Router } from 'express';
import { getStateCounts, getStoresInBounds } from '../db';
import { getClusters } from '../cluster';
import type { ViewportQuery } from '../types';

const router = Router();

function parseViewport(q: Record<string, string>): ViewportQuery | null {
  const { swLat, swLng, neLat, neLng, zoom } = q;
  const parsed = {
    swLat: parseFloat(swLat),
    swLng: parseFloat(swLng),
    neLat: parseFloat(neLat),
    neLng: parseFloat(neLng),
    zoom:  parseFloat(zoom),
  };
  if (Object.values(parsed).some(isNaN)) return null;
  return parsed;
}

// Tier 1 — state-level aggregation (no viewport filter needed)
router.get('/states', (_req, res) => {
  res.json(getStateCounts());
});

// Tier 2 — supercluster results for viewport
router.get('/clusters', (req, res) => {
  const vp = parseViewport(req.query as Record<string, string>);
  if (!vp) return res.status(400).json({ error: 'Invalid viewport parameters' });

  const clusters = getClusters(vp.swLng, vp.swLat, vp.neLng, vp.neLat, vp.zoom);
  return res.json(clusters);
});

// Tier 3 — raw stores in viewport with optional filters
router.get('/stores', (req, res) => {
  const q = req.query as Record<string, string>;
  const vp = parseViewport(q);
  if (!vp) return res.status(400).json({ error: 'Invalid viewport parameters' });

  const filters = {
    status: q['status'],
    brand:  q['brand'],
    state:  q['state'],
  };

  const stores = getStoresInBounds(vp.swLat, vp.swLng, vp.neLat, vp.neLng, 500, filters);
  return res.json(stores);
});

export default router;
