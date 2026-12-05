import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Plus,
  ScanSearch,
  ParkingSquare,
  X,
} from 'lucide-react';
import { metroParkingApi } from '../services/metroParkingApi';
import { loadGoogleMapsScript } from '../utils/googleMaps';
import { useI18n } from '../utils/i18n';

function ProvenanceBadge({ provenance, isSynthetic, tr }) {
  if (isSynthetic || provenance === 'SYNTHETIC_DEMO') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
        {tr('Synthetic Demo Data')}
      </span>
    );
  }
  if (provenance === 'USER_SUBMITTED' || provenance === 'MIXED_LIVE_AND_DEMO') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
        {tr('User-Submitted')}
      </span>
    );
  }
  if (provenance === 'VERIFIED_STATION_COORDS') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
        {tr('Verified Station Coordinates')}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
      {tr('Not Verified')}
    </span>
  );
}

export default function MetroPassport() {
  const { language, tr } = useI18n();
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  const [stations, setStations] = React.useState([]);
  const [selectedStationId, setSelectedStationId] = React.useState('METRO-VANAZ');
  const [passport, setPassport] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');
  const [refreshingSummary, setRefreshingSummary] = React.useState(false);

  // Station issue submission state
  const [showIssueModal, setShowIssueModal] = React.useState(false);
  const [issueForm, setIssueForm] = React.useState({
    category: 'FOOTPATH_DAMAGED',
    road_name: '',
    priority: 'MEDIUM',
    description: '',
  });
  const [submittingIssue, setSubmittingIssue] = React.useState(false);

  // Google Map refs
  const mapRef = React.useRef(null);
  const mapInstanceRef = React.useRef(null);
  const markersRef = React.useRef([]);
  const [mapError, setMapError] = React.useState('');

  const loadStations = React.useCallback(async () => {
    try {
      const res = await metroParkingApi.listStations();
      const list = res.stations || [];
      setStations(list);
      if (list.length > 0 && !list.some((s) => s.station_id === selectedStationId)) {
        setSelectedStationId(list[0].station_id);
      }
    } catch (err) {
      setError(err.message || 'Failed to load Metro stations');
    }
  }, [selectedStationId]);

  const loadPassport = React.useCallback(async (stationId) => {
    if (!stationId) return;
    setLoading(true);
    setError('');
    try {
      const data = await metroParkingApi.getStationPassport(stationId);
      setPassport(data);
    } catch (err) {
      setError(err.message || 'Failed to load station passport');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadStations();
  }, [loadStations]);

  React.useEffect(() => {
    if (selectedStationId) {
      loadPassport(selectedStationId);
    }
  }, [selectedStationId, loadPassport]);

  // Render Google Map for selected station, parking bays, and issues
  React.useEffect(() => {
    if (!apiKey || !passport?.station || !mapRef.current) return;

    let cancelled = false;
    const st = passport.station;
    const center = { lat: st.location?.lat || 18.5071, lng: st.location?.lng || 73.80527 };

    loadGoogleMapsScript(apiKey)
      .then((maps) => {
        if (cancelled || !mapRef.current) return;
        setMapError('');

        if (!mapInstanceRef.current) {
          mapInstanceRef.current = new maps.Map(mapRef.current, {
            center,
            zoom: 16,
            streetViewControl: false,
            mapTypeControl: true,
          });
        } else {
          mapInstanceRef.current.panTo(center);
          mapInstanceRef.current.setZoom(16);
        }

        const map = mapInstanceRef.current;
        markersRef.current.forEach((m) => m.setMap(null));
        markersRef.current = [];

        const infoWindow = new maps.InfoWindow();

        // Station marker
        const stMarker = new maps.Marker({
          position: center,
          map,
          title: `${st.name} Metro Station`,
          icon: {
            path: maps.SymbolPath.CIRCLE,
            scale: 12,
            fillColor: '#4338ca',
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 2.5,
          },
        });
        stMarker.addListener('click', () => {
          infoWindow.setContent(
            `<div style="font-family:sans-serif;padding:4px;">
              <div style="font-weight:700;color:#1e1b4b;">${st.name} (${st.name_mr || ''})</div>
              <div style="font-size:12px;color:#475569;">${st.line} &bull; Verified Station Coordinates</div>
            </div>`
          );
          infoWindow.open(map, stMarker);
        });
        markersRef.current.push(stMarker);

        // Parking markers
        (passport.parking_locations || []).forEach((p) => {
          if (!p.location?.lat || !p.location?.lng) return;
          const color =
            p.availability_status === 'AVAILABLE'
              ? '#059669'
              : p.availability_status === 'FULL'
              ? '#dc2626'
              : '#64748b';
          const m = new maps.Marker({
            position: { lat: p.location.lat, lng: p.location.lng },
            map,
            title: p.name,
            icon: {
              path: maps.SymbolPath.CIRCLE,
              scale: 9,
              fillColor: color,
              fillOpacity: 0.95,
              strokeColor: '#ffffff',
              strokeWeight: 2,
            },
          });
          m.addListener('click', () => {
            infoWindow.setContent(
              `<div style="font-family:sans-serif;padding:4px;">
                <div style="font-weight:700;color:#0f172a;">P: ${p.name}</div>
                <div style="font-size:12px;color:#475569;">Type: ${p.parking_type} &bull; Status: ${p.availability_status}</div>
              </div>`
            );
            infoWindow.open(map, m);
          });
          markersRef.current.push(m);
        });

        // Obstruction & complaint markers
        (passport.obstruction_reports || []).forEach((o) => {
          if (!o.location?.lat || !o.location?.lng) return;
          const m = new maps.Marker({
            position: { lat: o.location.lat, lng: o.location.lng },
            map,
            title: o.report_id,
            icon: {
              path: maps.SymbolPath.CIRCLE,
              scale: 8,
              fillColor: '#d97706',
              fillOpacity: 0.95,
              strokeColor: '#ffffff',
              strokeWeight: 2,
            },
          });
          m.addListener('click', () => {
            infoWindow.setContent(
              `<div style="font-family:sans-serif;padding:4px;max-width:220px;">
                <div style="font-weight:700;color:#92400e;">${o.report_id} (${o.human_review_status})</div>
                <div style="font-size:12px;color:#475569;margin-top:2px;">${o.description}</div>
              </div>`
            );
            infoWindow.open(map, m);
          });
          markersRef.current.push(m);
        });
      })
      .catch((err) => {
        if (!cancelled) setMapError(err.message || 'Unable to load Google Maps');
      });

    return () => {
      cancelled = true;
    };
  }, [apiKey, passport]);

  const handleRefreshSummary = async () => {
    if (!selectedStationId || refreshingSummary) return;
    setRefreshingSummary(true);
    try {
      await metroParkingApi.refreshStationSummary(selectedStationId);
      await loadPassport(selectedStationId);
    } catch (err) {
      setError(err.message || 'Failed to refresh AI summary');
    } finally {
      setRefreshingSummary(false);
    }
  };

  const handleSubmitIssue = async (e) => {
    e.preventDefault();
    if (!issueForm.description.trim() || submittingIssue) return;
    setSubmittingIssue(true);
    try {
      await metroParkingApi.createStationComplaint(selectedStationId, issueForm);
      setIssueForm({ category: 'FOOTPATH_DAMAGED', road_name: '', priority: 'MEDIUM', description: '' });
      setShowIssueModal(false);
      await Promise.all([loadPassport(selectedStationId), loadStations()]);
    } catch (err) {
      setError(err.message || 'Could not submit station issue');
    } finally {
      setSubmittingIssue(false);
    }
  };

  const station = passport?.station;
  const profile = passport?.profile;
  const counts = profile?.counts || { open: 0, resolved: 0, verification_pending: 0 };

  const infraDimensions = profile
    ? [
        { title: tr('Footpath Condition'), data: profile.footpath_condition },
        { title: tr('Potholes & Damaged Roads'), data: profile.potholes_and_roads },
        { title: tr('Waterlogging & Drainage'), data: profile.waterlogging_drainage },
        { title: tr('Pedestrian Crossings'), data: profile.pedestrian_crossings },
        { title: tr('Accessibility Barriers'), data: profile.accessibility_barriers },
        { title: tr('Parking & Access Issues'), data: profile.parking_summary },
        { title: tr('Encroachments & Blocked Access'), data: profile.encroachments_blocked_access },
      ]
    : [];

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">
            {tr('Pune Metro Infrastructure Passport')}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {tr('Select a station to inspect access roads, footpaths, drainage, parking & repair history')}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <NavLink
            to="/parking"
            className="btn-secondary flex items-center gap-2"
          >
            <ParkingSquare className="w-4 h-4 text-slate-600" strokeWidth={1.75} />
            <span>{language === 'mr' ? 'स्मार्ट पार्किंग' : 'Smart Parking'}</span>
          </NavLink>
          <button
            type="button"
            onClick={() => setShowIssueModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" strokeWidth={1.75} />
            <span>{tr('Report Station Issue')}</span>
          </button>
        </div>
      </div>

      {/* Data Integrity Banner */}
      <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2">
        <span>
          <strong>Provenance Notice:</strong> Station coordinates are verified Pune Metro locations. Sample conditions, repair records, and demo parking entries are clearly tagged as <strong>Synthetic Demo Data</strong> and are never official MahaMetro/PMC operational feeds.
        </span>
      </div>

      {/* Station Selector */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
        <div className="flex flex-wrap gap-2">
          {stations.map((s) => {
            const active = s.station_id === selectedStationId;
            return (
              <button
                type="button"
                key={s.station_id}
                onClick={() => setSelectedStationId(s.station_id)}
                className={`px-3.5 py-2 rounded-xl border text-left transition-all ${
                  active
                    ? 'bg-indigo-700 text-white border-indigo-700 shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-indigo-50 hover:border-indigo-200'
                }`}
              >
                <div className="text-sm font-bold">
                  {language === 'mr' ? `${s.name_mr} (${s.name})` : s.name}
                </div>
                <div className={`text-[11px] ${active ? 'text-indigo-100' : 'text-slate-500'}`}>
                  {s.line} &bull; {s.counts?.open || 0} open
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">{error}</div>
      )}

      {loading && !passport ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
          Loading station infrastructure passport...
        </div>
      ) : station ? (
        <>
          {/* Station Header + Map + Counters */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                      {station.line}
                    </span>
                    <ProvenanceBadge provenance={station.data_source} isSynthetic={station.is_synthetic} tr={tr} />
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900">
                    {station.name} {station.name_mr ? `(${station.name_mr})` : ''}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">{station.location?.address}</p>
                  <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                    {station.location?.lat?.toFixed(5)}, {station.location?.lng?.toFixed(5)} &bull; {station.location?.ward}
                  </p>
                </div>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${station.location?.lat},${station.location?.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700 shrink-0 inline-flex items-center gap-1"
                >
                  <span>{tr('Get Directions')}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-center">
                  <div className="text-xl font-semibold text-red-700 tabular-nums">{counts.open || 0}</div>
                  <div className="text-[11px] font-medium text-slate-500 mt-0.5">{tr('Open Reports')}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-center">
                  <div className="text-xl font-semibold text-emerald-700 tabular-nums">{counts.resolved || 0}</div>
                  <div className="text-[11px] font-medium text-slate-500 mt-0.5">{tr('Resolved')}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-center">
                  <div className="text-xl font-semibold text-amber-700 tabular-nums">{counts.verification_pending || 0}</div>
                  <div className="text-[11px] font-medium text-slate-500 mt-0.5">{tr('Verification Pending')}</div>
                </div>
              </div>

              <div>
                <p className="label">{tr('Nearby Pedestrian Access Roads')}</p>
                <div className="flex flex-wrap gap-2">
                  {(station.nearby_access_roads || []).map((road) => (
                    <span key={road} className="px-3 py-1 rounded-lg bg-slate-100 text-xs font-medium text-slate-700">
                      {road}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bilingual Gemini Station Summary */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-700 inline-flex items-center gap-1.5">
                    <ScanSearch className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Gemini Station Summary ({language === 'mr' ? 'मराठी' : 'EN'})</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <ProvenanceBadge provenance={profile?.data_provenance} isSynthetic={profile?.is_synthetic} tr={tr} />
                    <button
                      type="button"
                      onClick={handleRefreshSummary}
                      disabled={refreshingSummary}
                      className="text-xs font-semibold text-indigo-700 hover:underline disabled:opacity-50"
                    >
                      {refreshingSummary ? '...' : tr('Refresh AI Summary')}
                    </button>
                  </div>
                </div>
                <p className="text-xs text-slate-800 leading-relaxed">
                  {language === 'mr'
                    ? profile?.ai_summary_mr || profile?.ai_summary_en
                    : profile?.ai_summary_en}
                </p>
                <p className="text-[11px] text-indigo-700 font-medium">
                  {tr('Human Verification Required')} &mdash; AI summary does not replace officer inspection.
                </p>
              </div>
            </div>

            {/* Interactive Google Map */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-3 shadow-sm flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-2 text-xs text-slate-500">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-700" /> Metro Station
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" /> Parking Available
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-600" /> Parking Full
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-600" /> Obstruction / Issue
                  </span>
                </div>
                <NavLink to="/parking" className="text-indigo-600 font-medium hover:underline inline-flex items-center gap-1">
                  <span>Manage Station Parking</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </NavLink>
              </div>
              <div className="relative flex-1 min-h-[360px] rounded-xl overflow-hidden bg-slate-100">
                <div ref={mapRef} className="w-full h-full min-h-[360px]" />
                {(!apiKey || mapError) && (
                  <div className="absolute inset-0 bg-slate-100/95 flex items-center justify-center p-6 text-center">
                    <p className="text-sm text-slate-600">{mapError || 'Configure Google Maps API key to view station map.'}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 7 Infrastructure Passport Conditions */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">Station Infrastructure Conditions</h3>
              <ProvenanceBadge provenance={profile?.data_provenance} isSynthetic={profile?.is_synthetic} tr={tr} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {infraDimensions.map((dim) => {
                const st = dim.data?.status || 'NOT_VERIFIED';
                const badgeClass =
                  st === 'NOT_VERIFIED'
                    ? 'bg-slate-100 text-slate-600 border-slate-200'
                    : st.includes('RESOLVED') || st.includes('REPAIRED')
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200';
                return (
                  <div key={dim.title} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-slate-900">{dim.title}</h4>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${badgeClass}`}>
                        {st.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {dim.data?.detail || 'No verified record yet.'}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Linked Complaints, Parking, & Repair History */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900">{tr('Repair & Complaint History')}</h3>
                <span className="text-xs text-slate-500">
                  {(passport.complaints || []).length} complaints &bull; {(passport.work_orders || []).length} work orders
                </span>
              </div>
              {(passport.complaints || []).length === 0 && (passport.work_orders || []).length === 0 ? (
                <p className="text-sm text-slate-500 py-4">No complaints or repair history recorded for this station yet.</p>
              ) : (
                <div className="space-y-3">
                  {(passport.complaints || []).map((c) => (
                    <div key={c.complaint_id} className="p-3.5 rounded-xl border border-slate-200 bg-white flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-mono font-bold text-indigo-700">{c.complaint_id}</span>
                          <span className="badge border-slate-200 bg-slate-50 text-slate-700">{c.status}</span>
                          <ProvenanceBadge provenance={c.data_provenance} isSynthetic={c.is_synthetic} tr={tr} />
                        </div>
                        <p className="text-xs text-slate-700">{c.description}</p>
                      </div>
                      <NavLink to={`/complaints/${c.complaint_id}`} className="text-xs font-medium text-indigo-600 hover:underline shrink-0 inline-flex items-center gap-1">
                        <span>View</span>
                        <ArrowRight className="w-3 h-3" />
                      </NavLink>
                    </div>
                  ))}
                  {(passport.work_orders || []).map((w) => (
                    <div key={w.work_id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-mono font-semibold text-slate-900">{w.work_id}</span>
                          <span className="badge border-emerald-200 bg-emerald-50 text-emerald-700">{w.status}</span>
                          <ProvenanceBadge provenance={w.data_provenance} isSynthetic={w.is_synthetic} tr={tr} />
                        </div>
                        <p className="text-xs text-slate-700">
                          {w.type?.replace(/_/g, ' ')} &bull; {w.contractor_name}
                        </p>
                      </div>
                      <NavLink to={`/work-orders/${w.work_id}/review`} className="text-xs font-medium text-indigo-600 hover:underline shrink-0 inline-flex items-center gap-1">
                        <span>Verify</span>
                        <ArrowRight className="w-3 h-3" />
                      </NavLink>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Station Parking & Obstruction Reports */}
            <div className="card space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-slate-900">Station Parking &amp; Obstructions</h3>
                <NavLink to="/parking" className="text-xs font-medium text-indigo-600 hover:underline inline-flex items-center gap-1">
                  <span>Open Smart Parking</span>
                  <ArrowRight className="w-3 h-3" />
                </NavLink>
              </div>
              <div className="space-y-3">
                {(passport.parking_locations || []).map((p) => (
                  <div key={p.parking_id} className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900">{language === 'mr' ? (p.name_mr || p.name) : p.name}</span>
                        <ProvenanceBadge provenance={p.data_provenance} isSynthetic={p.is_synthetic} tr={tr} />
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {tr(p.parking_type)} &bull; {p.capacity ? `Capacity: ${p.capacity}` : 'Capacity not verified'}
                      </p>
                    </div>
                    <span className={`badge ${
                      p.availability_status === 'AVAILABLE'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : p.availability_status === 'FULL'
                        ? 'border-red-200 bg-red-50 text-red-700'
                        : 'border-slate-200 bg-slate-100 text-slate-600'
                    }`}>
                      {tr(p.availability_status)}
                    </span>
                  </div>
                ))}

                {(passport.obstruction_reports || []).map((o) => (
                  <div key={o.report_id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-mono font-semibold text-slate-900">{o.report_id}</span>
                      <div className="flex items-center gap-2">
                        <span className="badge border-amber-200 bg-amber-50 text-amber-800">{o.human_review_status}</span>
                        <ProvenanceBadge provenance={o.data_provenance} isSynthetic={o.is_synthetic} tr={tr} />
                      </div>
                    </div>
                    <p className="text-xs text-slate-700">
                      {language === 'mr'
                        ? o.ai_analysis?.structured_description_mr || o.description
                        : o.ai_analysis?.structured_description_en || o.description}
                    </p>
                  </div>
                ))}

                {(passport.audit_reports || []).map((r) => (
                  <div key={r.report_id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-mono font-semibold text-indigo-600">{r.report_id}</span>
                      <p className="text-xs text-slate-700 mt-0.5">{language === 'mr' ? r.summary_mr : r.summary_en}</p>
                    </div>
                    <NavLink to={`/reports/${r.report_id}`} className="text-xs font-medium text-indigo-600 hover:underline shrink-0 inline-flex items-center gap-1">
                      <span>Audit</span>
                      <ArrowRight className="w-3 h-3" />
                    </NavLink>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      ) : null}

      {/* Report Station Issue Modal */}
      {showIssueModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <form onSubmit={handleSubmitIssue} className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">
                {tr('Report Station Issue')} ({station?.name})
              </h3>
              <button
                type="button"
                onClick={() => setShowIssueModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="label">{tr('Category')}</label>
              <select
                value={issueForm.category}
                onChange={(e) => setIssueForm((p) => ({ ...p, category: e.target.value }))}
                className="input"
              >
                <option value="FOOTPATH_DAMAGED">Footpath / Pedestrian Access</option>
                <option value="ROAD_POTHOLE">Road Pothole</option>
                <option value="DRAINAGE_BLOCKED">Waterlogging / Drainage</option>
                <option value="STREETLIGHT_BROKEN">Broken Streetlight</option>
                <option value="OTHER">Encroachment / Accessibility Barrier</option>
              </select>
            </div>
            <div>
              <label className="label">Access Road / Gate</label>
              <input
                type="text"
                value={issueForm.road_name}
                onChange={(e) => setIssueForm((p) => ({ ...p, road_name: e.target.value }))}
                placeholder={station?.nearby_access_roads?.[0] || 'Access road or gate'}
                className="input"
              />
            </div>
            <div>
              <label className="label">{tr('Description')}</label>
              <textarea
                required
                rows={3}
                value={issueForm.description}
                onChange={(e) => setIssueForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Describe footpath, drainage, crossing, or accessibility issue..."
                className="input"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowIssueModal(false)} className="btn-secondary">
                {tr('Cancel')}
              </button>
              <button type="submit" disabled={submittingIssue} className="btn-primary">
                {submittingIssue ? tr('Submitting...') : tr('Submit Complaint')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

