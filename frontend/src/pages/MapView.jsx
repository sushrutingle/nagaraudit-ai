import React from 'react';
import { MapPin, RefreshCw, Construction, FileText, Wrench } from 'lucide-react';
import { useI18n } from '../utils/i18n';

const PUNE_CENTER = { lat: 18.5134, lng: 73.8407 };

const MARKERS = [
  { id: 'PMC-GR-2026-001', lat: 18.5074, lng: 73.8077, type: 'complaint', category: 'Pothole', road: 'Karve Road, Kothrud', status: 'OPEN', color: '#dc2626' },
  { id: 'PMC-GR-2026-002', lat: 18.5220, lng: 73.8415, type: 'complaint', category: 'Drainage', road: 'FC Road, Shivajinagar', status: 'IN_PROGRESS', color: '#d97706' },
  { id: 'PMC-RW-2026-001', lat: 18.5190, lng: 73.8510, type: 'work_order', category: 'Resurfacing', road: 'JM Road', status: 'COMPLETED', color: '#059669' },
  { id: 'PMC-GR-2026-003', lat: 18.4830, lng: 73.8300, type: 'complaint', category: 'Streetlight', road: 'Sinhagad Road', status: 'ASSIGNED', color: '#2563eb' },
  { id: 'PMC-GR-2026-004', lat: 18.5018, lng: 73.8636, type: 'complaint', category: 'Pothole', road: 'Swargate Chowk', status: 'FLAGGED', color: '#9333ea' },
];

let googleMapsScriptPromise = null;

function loadGoogleMapsScript(apiKey) {
  if (window.google?.maps) {
    return Promise.resolve(window.google.maps);
  }
  if (googleMapsScriptPromise) {
    return googleMapsScriptPromise;
  }
  googleMapsScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-google-maps="true"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(window.google.maps));
      existing.addEventListener('error', () => reject(new Error('Failed to load Google Maps script')));
      return;
    }
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}`;
    script.async = true;
    script.defer = true;
    script.dataset.googleMaps = 'true';
    script.onload = () => {
      if (window.google?.maps) {
        resolve(window.google.maps);
      } else {
        reject(new Error('Google Maps API unavailable'));
      }
    };
    script.onerror = () => reject(new Error('Failed to load Google Maps script'));
    document.head.appendChild(script);
  });
  return googleMapsScriptPromise;
}

export default function MapView() {
  const { tr } = useI18n();
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  const mapContainerRef = React.useRef(null);
  const mapInstanceRef = React.useRef(null);
  const markerRefs = React.useRef([]);
  const infoWindowRef = React.useRef(null);

  const [mapError, setMapError] = React.useState(null);
  const [mapReady, setMapReady] = React.useState(false);
  const [selectedId, setSelectedId] = React.useState(null);

  const initMap = React.useCallback(async () => {
    if (!apiKey || !mapContainerRef.current) {
      return;
    }
    setMapError(null);

    const prevAuthFailure = window.gm_authFailure;
    window.gm_authFailure = () => {
      setMapError('Google Maps authentication failed. Verify the Maps JavaScript API is enabled and unrestricted for localhost.');
      setMapReady(false);
    };

    try {
      const maps = await loadGoogleMapsScript(apiKey);
      if (!mapContainerRef.current) return;

      const map = new maps.Map(mapContainerRef.current, {
        center: PUNE_CENTER,
        zoom: 13,
        mapTypeControl: true,
        streetViewControl: false,
        fullscreenControl: true,
      });
      mapInstanceRef.current = map;

      const infoWindow = new maps.InfoWindow();
      infoWindowRef.current = infoWindow;

      markerRefs.current.forEach((m) => m.marker.setMap(null));
      markerRefs.current = MARKERS.map((item) => {
        const marker = new maps.Marker({
          position: { lat: item.lat, lng: item.lng },
          map,
          title: `${item.category} - ${item.road}`,
          icon: {
            path: maps.SymbolPath.CIRCLE,
            scale: 10,
            fillColor: item.color,
            fillOpacity: 0.95,
            strokeColor: '#ffffff',
            strokeWeight: 2,
          },
        });

        marker.addListener('click', () => {
          setSelectedId(item.id);
          infoWindow.setContent(
            `<div style="font-family:sans-serif;padding:4px 2px;">
              <div style="font-weight:700;font-size:13px;color:#0f172a;">${item.category} (${item.status})</div>
              <div style="font-size:12px;color:#475569;margin-top:2px;">${item.road}</div>
              <div style="font-size:11px;color:#64748b;margin-top:4px;">ID: ${item.id}</div>
            </div>`
          );
          infoWindow.open(map, marker);
        });

        return { id: item.id, marker, item };
      });

      setMapReady(true);
    } catch (err) {
      setMapError(err.message || 'Unable to initialize Google Maps');
      setMapReady(false);
    } finally {
      if (prevAuthFailure) {
        window.gm_authFailure = prevAuthFailure;
      }
    }
  }, [apiKey]);

  React.useEffect(() => {
    initMap();
  }, [initMap]);

  const focusMarker = (markerId) => {
    setSelectedId(markerId);
    const entry = markerRefs.current.find((m) => m.id === markerId);
    if (entry && mapInstanceRef.current && infoWindowRef.current) {
      mapInstanceRef.current.panTo({ lat: entry.item.lat, lng: entry.item.lng });
      mapInstanceRef.current.setZoom(15);
      window.google?.maps?.event.trigger(entry.marker, 'click');
    }
  };

  const handleRefresh = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.panTo(PUNE_CENTER);
      mapInstanceRef.current.setZoom(13);
      infoWindowRef.current?.close();
      setSelectedId(null);
    } else {
      initMap();
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">{tr('Infrastructure Map')}</h1>
          <p className="text-sm text-slate-500 mt-1">{tr('Geospatial view of complaints, work orders, and conflicts')}</p>
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          className="btn-secondary flex items-center gap-2 self-start md:self-auto"
        >
          <RefreshCw className="w-4 h-4 text-slate-500" strokeWidth={1.75} />
          <span>{tr('Refresh Map')}</span>
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/90 p-2 shadow-[0_1px_2px_rgba(15,23,42,0.04)] h-[600px] relative overflow-hidden">
        {apiKey ? (
          <>
            <div ref={mapContainerRef} className="w-full h-full rounded-lg" />
            {(!mapReady || mapError) && (
              <div className="absolute inset-0 bg-slate-100/90 flex items-center justify-center p-6">
                <div className="text-center max-w-md space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center mx-auto text-slate-500">
                    <MapPin className="w-6 h-6" strokeWidth={1.75} />
                  </div>
                  <p className="text-slate-700 font-medium text-sm">
                    {mapError || 'Loading Google Maps...'}
                  </p>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="absolute inset-0 bg-slate-100/50 flex items-center justify-center">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center mx-auto text-slate-500">
                <MapPin className="w-6 h-6" strokeWidth={1.75} />
              </div>
              <p className="text-slate-600 font-medium text-sm">Google Maps integration</p>
              <p className="text-xs text-slate-400">Configure Google Maps API key to enable interactive map</p>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <h3 className="text-base font-semibold text-slate-900 mb-4">{tr('Marker Legend')}</h3>
          <div className="space-y-2.5">
            {MARKERS.map((m) => {
              const Icon = m.type === 'work_order' ? Wrench : m.type === 'conflict' ? Construction : FileText;
              return (
                <div
                  key={m.id}
                  onClick={() => focusMarker(m.id)}
                  className={`flex items-center gap-3 p-2.5 rounded-xl cursor-pointer border transition-colors ${
                    selectedId === m.id
                      ? 'bg-indigo-50/70 border-indigo-200'
                      : 'border-transparent hover:bg-slate-50'
                  }`}
                >
                  <span
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0"
                    style={{ backgroundColor: m.color }}
                  >
                    <Icon className="w-4 h-4" strokeWidth={1.75} />
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{m.category} &mdash; {m.road}</p>
                    <p className="text-xs text-slate-500">{tr(m.status)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="card">
          <h3 className="text-base font-semibold text-slate-900 mb-4">{tr('Cluster Summary')}</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/70">
              <span className="text-sm text-slate-600">{tr('Total Markers')}</span>
              <span className="text-sm font-semibold text-slate-900 tabular-nums">{MARKERS.length}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/70">
              <span className="text-sm text-slate-600">{tr('Open Complaints')}</span>
              <span className="text-sm font-semibold text-slate-900 tabular-nums">2</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/70">
              <span className="text-sm text-slate-600">{tr('Active Work')}</span>
              <span className="text-sm font-semibold text-slate-900 tabular-nums">1</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/70">
              <span className="text-sm text-slate-600">{tr('Conflicts')}</span>
              <span className="text-sm font-semibold text-slate-900 tabular-nums">0</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
