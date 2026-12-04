import React from 'react';

const MARKERS = [
  { id: 1, lat: 50, lng: 30, type: 'complaint', category: 'Pothole', status: 'OPEN' },
  { id: 2, lat: 65, lng: 70, type: 'complaint', category: 'Drainage', status: 'IN_PROGRESS' },
  { id: 3, lat: 35, lng: 45, type: 'work_order', category: 'Resurfacing', status: 'COMPLETED' },
  { id: 4, lat: 80, lng: 20, type: 'complaint', category: 'Streetlight', status: 'ASSIGNED' },
  { id: 5, lat: 45, lng: 85, type: 'complaint', category: 'Pothole', status: 'FLAGGED' },
];

export default function MapView() {
  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Infrastructure Map</h1>
          <p className="text-slate-500 mt-1">Geospatial view of complaints, work orders, and conflicts</p>
        </div>
        <button className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2">
          <span className="text-sm">&#8635;</span>
          <span>Refresh Map</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm h-[600px] relative overflow-hidden">
        <div className="absolute inset-0 bg-slate-100/50 flex items-center justify-center">
          <div className="text-center">
            <div className="text-6xl mb-4">&#128205;</div>
            <p className="text-slate-500 text-sm">Google Maps integration</p>
            <p className="text-xs text-slate-400 mt-1">Configure Google Maps API key to enable interactive map</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Marker Legend</h3>
          <div className="space-y-3">
            {MARKERS.map((m, i) => (
              <div key={i} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 cursor-pointer">
                <span className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-700">
                  {m.type.charAt(0)}
                </span>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-800">{m.category}</p>
                  <p className="text-xs text-slate-500">{m.status}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Cluster Summary</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
              <span className="text-sm text-slate-600">Total Markers</span>
              <span className="text-sm font-bold text-slate-900">{MARKERS.length}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
              <span className="text-sm text-slate-600">Open Complaints</span>
              <span className="text-sm font-bold text-slate-900">2</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
              <span className="text-sm text-slate-600">Active Work</span>
              <span className="text-sm font-bold text-slate-900">1</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
              <span className="text-sm text-slate-600">Conflicts</span>
              <span className="text-sm font-bold text-slate-900">0</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}