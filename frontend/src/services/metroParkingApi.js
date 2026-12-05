import {
  FALLBACK_STATIONS,
  FALLBACK_PARKING,
  FALLBACK_OBSTRUCTIONS,
  FALLBACK_CLUSTERS,
  FALLBACK_OVERVIEW,
  buildFallbackPassport,
} from '../data/metroDemoFallback';

function getApiBase() {
  if (import.meta.env.DEV) {
    return '';
  }
  return (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/api\/v1\/?$/, '');
}

async function requestJson(path, options = {}) {
  const token = localStorage.getItem('firebase_id_token');
  const headers = { ...(options.headers || {}) };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${getApiBase()}${path}`, { ...options, headers });
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const err = await res.json();
      msg = err.detail || msg;
    } catch {
      // Ignore parse error
    }
    throw new Error(msg);
  }
  return res.json();
}

export const metroParkingApi = {
  listStations: async () => {
    try {
      return await requestJson('/metro/stations');
    } catch {
      return { stations: FALLBACK_STATIONS, offlineFallback: true };
    }
  },
  getStationPassport: async (stationId) => {
    try {
      return await requestJson(`/metro/stations/${encodeURIComponent(stationId)}`);
    } catch {
      return buildFallbackPassport(stationId);
    }
  },
  refreshStationSummary: (stationId) =>
    requestJson(`/metro/stations/${encodeURIComponent(stationId)}/summarize`, { method: 'POST' }),
  createStationComplaint: (stationId, payload) =>
    requestJson(`/metro/stations/${encodeURIComponent(stationId)}/complaints`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  getDashboardOverview: async () => {
    try {
      return await requestJson('/metro/dashboard-overview');
    } catch {
      return FALLBACK_OVERVIEW;
    }
  },
  listParkingLocations: async (stationId) => {
    try {
      return await requestJson(stationId ? `/parking/locations?station_id=${encodeURIComponent(stationId)}` : '/parking/locations');
    } catch {
      return {
        parking_locations: stationId ? FALLBACK_PARKING.filter((p) => p.station_id === stationId) : FALLBACK_PARKING,
      };
    }
  },
  listParkingStatusReports: async (parkingId, stationId) => {
    try {
      const params = new URLSearchParams();
      if (parkingId) params.set('parking_id', parkingId);
      if (stationId) params.set('station_id', stationId);
      const q = params.toString();
      return await requestJson(q ? `/parking/status-reports?${q}` : '/parking/status-reports');
    } catch {
      return { status_reports: [] };
    }
  },
  submitParkingStatus: (payload) =>
    requestJson('/parking/status-updates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  listObstructionReports: async (stationId) => {
    try {
      return await requestJson(stationId ? `/parking/obstructions?station_id=${encodeURIComponent(stationId)}` : '/parking/obstructions');
    } catch {
      return {
        obstruction_reports: stationId ? FALLBACK_OBSTRUCTIONS.filter((o) => o.station_id === stationId) : FALLBACK_OBSTRUCTIONS,
      };
    }
  },
  getRecurringClusters: async (stationId) => {
    try {
      return await requestJson(stationId ? `/parking/recurring?station_id=${encodeURIComponent(stationId)}` : '/parking/recurring');
    } catch {
      return {
        clusters: stationId ? FALLBACK_CLUSTERS.filter((c) => c.station_id === stationId) : FALLBACK_CLUSTERS,
      };
    }
  },
  reportObstruction: (formData) =>
    requestJson('/parking/obstructions/report', {
      method: 'POST',
      body: formData,
    }),
  reviewObstruction: (reportId, payload) =>
    requestJson(`/parking/obstructions/${encodeURIComponent(reportId)}/review`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
};
