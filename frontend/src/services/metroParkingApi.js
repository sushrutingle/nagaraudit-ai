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
  listStations: () => requestJson('/metro/stations'),
  getStationPassport: (stationId) => requestJson(`/metro/stations/${encodeURIComponent(stationId)}`),
  refreshStationSummary: (stationId) =>
    requestJson(`/metro/stations/${encodeURIComponent(stationId)}/summarize`, { method: 'POST' }),
  createStationComplaint: (stationId, payload) =>
    requestJson(`/metro/stations/${encodeURIComponent(stationId)}/complaints`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  getDashboardOverview: () => requestJson('/metro/dashboard-overview'),
  listParkingLocations: (stationId) =>
    requestJson(stationId ? `/parking/locations?station_id=${encodeURIComponent(stationId)}` : '/parking/locations'),
  listParkingStatusReports: (parkingId, stationId) => {
    const params = new URLSearchParams();
    if (parkingId) params.set('parking_id', parkingId);
    if (stationId) params.set('station_id', stationId);
    const q = params.toString();
    return requestJson(q ? `/parking/status-reports?${q}` : '/parking/status-reports');
  },
  submitParkingStatus: (payload) =>
    requestJson('/parking/status-updates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  listObstructionReports: (stationId) =>
    requestJson(stationId ? `/parking/obstructions?station_id=${encodeURIComponent(stationId)}` : '/parking/obstructions'),
  getRecurringClusters: (stationId) =>
    requestJson(stationId ? `/parking/recurring?station_id=${encodeURIComponent(stationId)}` : '/parking/recurring'),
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

