import React from 'react';
import { NavLink } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, TrainFront, X } from 'lucide-react';
import { metroParkingApi } from '../services/metroParkingApi';
import { loadGoogleMapsScript } from '../utils/googleMaps';
import { useI18n } from '../utils/i18n';

function formatTimestamp(ts) {
  if (!ts) return 'Not yet updated';
  try {
    return new Date(ts).toLocaleString();
  } catch {
    return String(ts);
  }
}

export default function SmartParking() {
  const { language, tr } = useI18n();
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  const [stations, setStations] = React.useState([]);
  const [selectedStation, setSelectedStation] = React.useState('');
  const [parkingLocations, setParkingLocations] = React.useState([]);
  const [obstructions, setObstructions] = React.useState([]);
  const [clusters, setClusters] = React.useState([]);
  const [statusReports, setStatusReports] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  // Status update modal
  const [activeParkingForStatus, setActiveParkingForStatus] = React.useState(null);
  const [statusForm, setStatusForm] = React.useState({ reported_status: 'AVAILABLE', note: '' });
  const [updatingStatus, setUpdatingStatus] = React.useState(false);

  // Obstruction photo report state
  const [obsForm, setObsForm] = React.useState({
    station_id: 'METRO-VANAZ',
    parking_id: '',
    address: '',
    description: '',
  });
  const [obsFile, setObsFile] = React.useState(null);
  const [obsPreview, setObsPreview] = React.useState('');
  const [submittingObs, setSubmittingObs] = React.useState(false);
  const [latestObsResult, setLatestObsResult] = React.useState(null);
  const [reviewingId, setReviewingId] = React.useState(null);

  // Map refs
  const mapRef = React.useRef(null);
  const mapInstanceRef = React.useRef(null);
  const markersRef = React.useRef([]);
  const [mapError, setMapError] = React.useState('');

  const loadAll = React.useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const stationFilter = selectedStation || undefined;
      const [stRes, parkRes, obsRes, cluRes, statRes] = await Promise.all([
        metroParkingApi.listStations(),
        metroParkingApi.listParkingLocations(stationFilter),
        metroParkingApi.listObstructionReports(stationFilter),
        metroParkingApi.getRecurringClusters(stationFilter),
        metroParkingApi.listParkingStatusReports(undefined, stationFilter),
      ]);
      setStations(stRes.stations || []);
      setParkingLocations(parkRes.parking_locations || []);
      setObstructions(obsRes.obstruction_reports || []);
      setClusters(cluRes.clusters || []);
      setStatusReports(statRes.status_reports || []);
    } catch (err) {
      setError(err.message || 'Failed to load Smart Parking data');
    } finally {
      setLoading(false);
    }
  }, [selectedStation]);

  React.useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Google Map rendering parking + obstruction pins
  React.useEffect(() => {
    if (!apiKey || !mapRef.current) return;
    let cancelled = false;

    const targetStation = stations.find((s) => s.station_id === selectedStation) || stations[0];
    const center = targetStation?.location
      ? { lat: targetStation.location.lat, lng: targetStation.location.lng }
      : { lat: 18.5134, lng: 73.8407 };

    loadGoogleMapsScript(apiKey)
      .then((maps) => {
        if (cancelled || !mapRef.current) return;
        setMapError('');
        if (!mapInstanceRef.current) {
          mapInstanceRef.current = new maps.Map(mapRef.current, {
            center,
            zoom: selectedStation ? 16 : 13,
            streetViewControl: false,
          });
        } else {
          mapInstanceRef.current.panTo(center);
          mapInstanceRef.current.setZoom(selectedStation ? 16 : 13);
        }

        const map = mapInstanceRef.current;
        markersRef.current.forEach((m) => m.setMap(null));
        markersRef.current = [];
        const infoWindow = new maps.InfoWindow();

        parkingLocations.forEach((p) => {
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
              scale: 10,
              fillColor: color,
              fillOpacity: 0.95,
              strokeColor: '#ffffff',
              strokeWeight: 2,
            },
          });
          m.addListener('click', () => {
            infoWindow.setContent(
              `<div style="font-family:sans-serif;padding:4px;">
                <div style="font-weight:700;">${p.name}</div>
                <div style="font-size:12px;color:#475569;">${p.parking_type} &bull; ${p.availability_status}</div>
              </div>`
            );
            infoWindow.open(map, m);
          });
          markersRef.current.push(m);
        });

        obstructions.forEach((o) => {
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
                <div style="font-weight:700;color:#92400e;">${o.report_id}</div>
                <div style="font-size:12px;color:#475569;">${o.description}</div>
              </div>`
            );
            infoWindow.open(map, m);
          });
          markersRef.current.push(m);
        });
      })
      .catch((err) => {
        if (!cancelled) setMapError(err.message || 'Unable to initialize Google Maps');
      });

    return () => {
      cancelled = true;
    };
  }, [apiKey, stations, selectedStation, parkingLocations, obstructions]);

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    if (!activeParkingForStatus || updatingStatus) return;
    setUpdatingStatus(true);
    try {
      await metroParkingApi.submitParkingStatus({
        parking_id: activeParkingForStatus.parking_id,
        station_id: activeParkingForStatus.station_id,
        reported_status: statusForm.reported_status,
        note: statusForm.note || null,
      });
      setActiveParkingForStatus(null);
      setStatusForm({ reported_status: 'AVAILABLE', note: '' });
      await loadAll();
    } catch (err) {
      setError(err.message || 'Could not update parking status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleObstructionFileChange = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setObsFile(f);
    setObsPreview(URL.createObjectURL(f));
  };

  const handleObstructionSubmit = async (e) => {
    e.preventDefault();
    if (!obsFile || submittingObs) return;
    setSubmittingObs(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('station_id', obsForm.station_id);
      fd.append('description', obsForm.description);
      if (obsForm.parking_id) fd.append('parking_id', obsForm.parking_id);
      if (obsForm.address) fd.append('address', obsForm.address);
      fd.append('file', obsFile);

      const created = await metroParkingApi.reportObstruction(fd);
      setLatestObsResult(created);
      setObsForm((p) => ({ ...p, address: '', description: '' }));
      setObsFile(null);
      setObsPreview('');
      await loadAll();
    } catch (err) {
      setError(err.message || 'Failed to submit parking obstruction report');
    } finally {
      setSubmittingObs(false);
    }
  };

  const handleReviewObstruction = async (reportId, decision, generateAudit) => {
    setReviewingId(reportId);
    try {
      await metroParkingApi.reviewObstruction(reportId, {
        decision,
        remarks: decision === 'confirm' ? 'Confirmed by municipal officer review' : 'Dismissed after review',
        generate_audit_report: generateAudit,
      });
      await loadAll();
    } catch (err) {
      setError(err.message || 'Failed to submit review');
    } finally {
      setReviewingId(null);
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">{tr('Smart Parking Intelligence')}</h1>
          <p className="text-sm text-slate-500 mt-1">
            {tr('Station parking discovery, live availability updates & AI obstruction reporting')}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <select
            aria-label="Filter by Metro station"
            value={selectedStation}
            onChange={(e) => {
              setSelectedStation(e.target.value);
              if (e.target.value) {
                setObsForm((p) => ({ ...p, station_id: e.target.value }));
              }
            }}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700"
          >
            <option value="">{tr('All Stations')}</option>
            {stations.map((s) => (
              <option key={s.station_id} value={s.station_id}>
                {language === 'mr' ? `${s.name_mr} (${s.name})` : s.name}
              </option>
            ))}
          </select>
          <NavLink
            to="/metro"
            className="btn-secondary flex items-center gap-2"
          >
            <TrainFront className="w-4 h-4 text-slate-600" strokeWidth={1.75} />
            <span>{language === 'mr' ? 'मेट्रो पासपोर्ट' : 'Metro Passport'}</span>
          </NavLink>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">{error}</div>
      )}

      {/* Map + Parking Discovery Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-3 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-2 text-xs text-slate-500">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" /> {tr('AVAILABLE')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-600" /> {tr('FULL')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-500" /> {tr('UNKNOWN')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-600" /> Obstruction
              </span>
            </div>
          </div>
          <div className="relative h-[360px] rounded-xl overflow-hidden bg-slate-100">
            <div ref={mapRef} className="w-full h-full" />
            {(!apiKey || mapError) && (
              <div className="absolute inset-0 bg-slate-100/95 flex items-center justify-center p-6 text-center">
                <p className="text-sm text-slate-600">{mapError || 'Configure Google Maps API key to view parking map.'}</p>
              </div>
            )}
          </div>
        </div>

        {/* Parking Discovery & Live Availability */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Parking Locations &amp; Availability</h2>
            <span className="text-xs text-slate-500">{parkingLocations.length} bays</span>
          </div>

          <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
            {loading && parkingLocations.length === 0 ? (
              <p className="text-sm text-slate-500">Loading parking bays...</p>
            ) : (
              parkingLocations.map((p) => (
                <div key={p.parking_id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        {language === 'mr' ? p.name_mr || p.name : p.name}
                      </h3>
                      <p className="text-xs text-slate-500">{p.location?.address}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`badge ${
                          p.availability_status === 'AVAILABLE'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : p.availability_status === 'FULL'
                            ? 'border-red-200 bg-red-50 text-red-700'
                            : 'border-slate-200 bg-slate-100 text-slate-700'
                        }`}
                      >
                        {tr(p.availability_status)}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white border border-slate-200 text-slate-600">
                        {p.is_synthetic && p.data_provenance === 'SYNTHETIC_DEMO' ? tr('Synthetic Demo Data') : tr('User-Submitted')}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                    <span className="font-medium">{tr(p.parking_type)}</span>
                    <span>&bull;</span>
                    <span>{p.capacity ? `Capacity: ${p.capacity}` : 'Capacity not verified'}</span>
                    <span>&bull;</span>
                    <span>{p.fee_info || 'Fee info unavailable'}</span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                    <span className="text-slate-500">
                      Last updated: <strong>{formatTimestamp(p.last_updated)}</strong>
                      {p.last_updated_by ? ` (${p.last_updated_by})` : ''}
                    </span>
                    <div className="flex items-center gap-3">
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${p.location?.lat},${p.location?.lng}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-slate-600 font-medium hover:underline inline-flex items-center gap-1"
                      >
                        <span>{tr('Get Directions')}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveParkingForStatus(p);
                          setStatusForm({ reported_status: p.availability_status || 'AVAILABLE', note: '' });
                        }}
                        className="px-3 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 font-semibold hover:bg-indigo-100"
                      >
                        {tr('Update Availability')}
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Report Obstruction with Gemini + Recurring Clusters */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{tr('Report Obstruction')} (Gemini AI)</h2>
            <p className="text-xs text-slate-500 mt-1">
              Upload a photo of blocked footpaths or parking access. Gemini identifies visible obstructions and flags them for human review (never declares illegality automatically).
            </p>
          </div>

          <form onSubmit={handleObstructionSubmit} className="space-y-4">
            <div>
              <label className="label">Nearest Metro Station</label>
              <select
                value={obsForm.station_id}
                onChange={(e) => setObsForm((p) => ({ ...p, station_id: e.target.value }))}
                className="input"
              >
                {stations.map((s) => (
                  <option key={s.station_id} value={s.station_id}>
                    {language === 'mr' ? `${s.name_mr} (${s.name})` : s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Access Road / Gate Location</label>
              <input
                type="text"
                value={obsForm.address}
                onChange={(e) => setObsForm((p) => ({ ...p, address: e.target.value }))}
                placeholder="e.g., Footpath outside Vanaz Gate B"
                className="input"
              />
            </div>

            <div>
              <label className="label">{tr('Description')}</label>
              <textarea
                rows={2}
                value={obsForm.description}
                onChange={(e) => setObsForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Describe footpath blockage or parking issue..."
                className="input"
              />
            </div>

            <div>
              <label className="label">Upload Photograph (Required)</label>
              <input
                type="file"
                accept="image/*"
                required
                onChange={handleObstructionFileChange}
                className="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
              />
              {obsPreview && (
                <img src={obsPreview} alt="Obstruction preview" className="mt-3 w-full h-40 object-cover rounded-xl border border-slate-200" />
              )}
            </div>

            <button type="submit" disabled={!obsFile || submittingObs} className="btn-primary w-full">
              {submittingObs ? 'Analyzing with Gemini...' : tr('Report Obstruction')}
            </button>
          </form>

          {latestObsResult && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono font-bold text-amber-900">{latestObsResult.report_id}</span>
                <span className="badge border-amber-300 bg-white text-amber-900">
                  {latestObsResult.ai_analysis?.recommended_human_review_status || 'NEEDS_HUMAN_VERIFICATION'}
                </span>
              </div>
              <p className="text-xs font-semibold text-slate-900">
                Category: {latestObsResult.ai_analysis?.issue_category}
              </p>
              <p className="text-xs text-slate-700">
                {language === 'mr'
                  ? latestObsResult.ai_analysis?.structured_description_mr
                  : latestObsResult.ai_analysis?.structured_description_en}
              </p>
              {(latestObsResult.ai_analysis?.evidence_limitations || []).length > 0 && (
                <p className="text-[11px] text-amber-800">
                  Limitations: {latestObsResult.ai_analysis.evidence_limitations.join(' ')}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Recurring Clusters + Human Review Queue */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900">{tr('Recurring Parking Clusters')}</h2>
            <div className="space-y-3">
              {clusters.map((c) => (
                <div
                  key={c.cluster_key}
                  className={`p-4 rounded-xl border ${
                    c.is_recurring ? 'bg-red-50/60 border-red-200' : 'bg-slate-50 border-slate-200'
                  } flex flex-col sm:flex-row sm:items-center justify-between gap-3`}
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {language === 'mr' ? c.station_name_mr : c.station_name} &mdash; {c.issue_category.replace(/_/g, ' ')}
                      </span>
                      {c.is_recurring && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-600 text-white">
                          Recurring ({c.report_count} reports)
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white border border-slate-200 text-slate-600">
                        {c.is_synthetic ? tr('Synthetic Demo Data') : tr('User-Submitted')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">
                      {c.sample_address} &bull; Pedestrian obstruction reports: <strong>{c.pedestrian_obstruction_count}</strong> &bull; Pending review: <strong>{c.pending_human_review_count}</strong>
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    {(c.linked_audit_report_ids || []).map((rid) => (
                      <NavLink key={rid} to={`/reports/${rid}`} className="px-3 py-1 rounded-lg bg-indigo-700 text-white text-xs font-semibold hover:bg-indigo-800">
                        Audit {rid}
                      </NavLink>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Obstruction Reports &amp; Officer Review</h2>
            <div className="space-y-3">
              {obstructions.map((o) => (
                <div key={o.report_id} className="p-4 rounded-xl border border-slate-200 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono font-bold text-indigo-700">{o.report_id}</span>
                      <span className="badge border-amber-200 bg-amber-50 text-amber-800">{o.human_review_status}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600">
                        {o.is_synthetic ? tr('Synthetic Demo Data') : tr('User-Submitted')}
                      </span>
                    </div>
                    {o.linked_complaint_id && (
                      <NavLink to={`/complaints/${o.linked_complaint_id}`} className="text-xs font-medium text-indigo-600 hover:underline inline-flex items-center gap-1">
                        <span>{o.linked_complaint_id}</span>
                        <ArrowRight className="w-3 h-3" />
                      </NavLink>
                    )}
                  </div>

                  <p className="text-xs text-slate-700">
                    {language === 'mr'
                      ? o.ai_analysis?.structured_description_mr || o.description
                      : o.ai_analysis?.structured_description_en || o.description}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Location: {o.location?.address} &bull; Vehicles seen: {(o.ai_analysis?.visible_vehicles || []).join(', ') || 'None identified'}
                  </p>

                  {o.human_review_status === 'PENDING_HUMAN_REVIEW' && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        disabled={reviewingId === o.report_id}
                        onClick={() => handleReviewObstruction(o.report_id, 'confirm', true)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 disabled:opacity-50"
                      >
                        {tr('Confirm Obstruction')} + {tr('Generate Audit Entry')}
                      </button>
                      <button
                        type="button"
                        disabled={reviewingId === o.report_id}
                        onClick={() => handleReviewObstruction(o.report_id, 'dismiss', false)}
                        className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 disabled:opacity-50"
                      >
                        {tr('Dismiss')}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {statusReports.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Recent Availability Updates</h3>
              <div className="space-y-2">
                {statusReports.slice(0, 5).map((sr) => (
                  <div key={sr.status_report_id} className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-slate-50">
                    <div>
                      <span className="font-mono font-semibold text-slate-800">{sr.parking_id}</span>
                      <span className="text-slate-500 ml-2">{sr.note || sr.reported_by_name}</span>
                    </div>
                    <span className="font-bold text-indigo-700">{tr(sr.reported_status)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Parking Availability Update Modal */}
      {activeParkingForStatus && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form onSubmit={handleStatusSubmit} className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-sm w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">{tr('Update Availability')}</h3>
              <button
                type="button"
                onClick={() => setActiveParkingForStatus(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600">{activeParkingForStatus.name}</p>
            <div>
              <label className="label">{tr('Status')}</label>
              <select
                value={statusForm.reported_status}
                onChange={(e) => setStatusForm((p) => ({ ...p, reported_status: e.target.value }))}
                className="input"
              >
                <option value="AVAILABLE">{tr('AVAILABLE')}</option>
                <option value="FULL">{tr('FULL')}</option>
                <option value="UNKNOWN">{tr('UNKNOWN')}</option>
              </select>
            </div>
            <div>
              <label className="label">Note (Optional)</label>
              <input
                type="text"
                value={statusForm.note}
                onChange={(e) => setStatusForm((p) => ({ ...p, note: e.target.value }))}
                placeholder="e.g., Gate B two-wheeler slots open"
                className="input"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setActiveParkingForStatus(null)} className="btn-secondary">
                {tr('Cancel')}
              </button>
              <button type="submit" disabled={updatingStatus} className="btn-primary">
                {updatingStatus ? 'Updating...' : tr('Update Availability')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

