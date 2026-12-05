import React from 'react';
import { useParams, NavLink } from 'react-router-dom';
import { useI18n } from '../utils/i18n';

const MOCK_PERMIT = {
  permit_id: 'PMC-EXC-2024-001',
  requesting_department: 'Water Supply',
  purpose: 'Water pipeline repair - 300mm main line leak',
  road_name: 'Karve Road',
  location: { lat: 18.5138, lng: 73.8412, road_name: 'Karve Road', ward: 'Kothrud-Bavdhan' },
  dates: {
    application_date: '2024-08-05',
    planned_start: '2024-08-10',
    planned_end: '2024-08-15',
    restoration_deadline: '2024-08-20',
  },
  status: 'CONFLICT_DETECTED',
  conflicts: [
    {
      type: 'WARRANTY_CONFLICT',
      severity: 'HIGH',
      conflicting_work_id: 'PMC-RW-2024-001',
      road_name: 'Karve Road',
      work_type: 'ROAD_RESURFACING',
      completed: '2024-05-20',
      warranty_end: '2025-05-20',
      contractor: 'Sahyadri Infrastructure Pvt. Ltd.',
      wasted_expenditure: 1850000,
      description: 'Road resurfaced on 2024-05-20. Warranty active until 2025-05-20.',
    }
  ],
  ai_analysis: {
    summary: 'High-severity warranty conflict detected. Excavation would void Rs 18.5 lakh road resurfacing warranty on recently repaired Karve Road.',
    recommendation: 'Coordinate with Road Department. Consider trenchless pipeline repair or reschedule until warranty expires.',
    nearby_works_count: 3,
    confidence: 0.95,
  },
  officer_decision: null,
};

export default function PermitDetail() {
  const { tr } = useI18n();
  const { id } = useParams();

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{tr('Excavation Permit')}</h1>
          <p className="text-slate-500 mt-1">{id || MOCK_PERMIT.permit_id}</p>
        </div>
        <NavLink to="/permits" className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2">
          <span className="text-sm">&#8592;</span>
          <span>{tr('Back to Permits')}</span>
        </NavLink>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="label">{tr('Permit ID')}</p>
                <p className="text-sm font-mono text-slate-900">{id || MOCK_PERMIT.permit_id}</p>
                <p className="label mt-4">{tr('Requesting Department')}</p>
                <p className="text-sm text-slate-800">{MOCK_PERMIT.requesting_department}</p>
                <p className="label mt-4">{tr('Purpose')}</p>
                <p className="text-sm text-slate-800">{MOCK_PERMIT.purpose}</p>
              </div>
              <div>
                <p className="label">{tr('Road')}</p>
                <p className="text-sm text-slate-800">{MOCK_PERMIT.road_name}</p>
                <p className="label mt-4">{tr('Status')}</p>
                <span className="badge border-amber-100 bg-amber-50 text-amber-700">
                  {tr(MOCK_PERMIT.status)}
                </span>
                <p className="label mt-4">{tr('Ward')}</p>
                <p className="text-sm text-slate-800">{MOCK_PERMIT.location.ward}</p>
              </div>
            </div>

            <div className="mt-6">
              <p className="label">Map Preview</p>
              <div className="h-64 bg-slate-100 rounded-xl border border-slate-200 flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-indigo-500/10" />
                <div className="relative z-10">
                  <div className="absolute -top-4 -left-4 w-8 h-8 rounded-full bg-red-600 border-4 border-white flex items-center justify-center text-white text-xs font-bold shadow-lg">
                    !
                  </div>
                  <div className="bg-white p-4 rounded-lg shadow-lg border border-slate-200">
                    <p className="text-sm font-medium text-slate-800">Map Preview</p>
                    <p className="text-xs text-slate-500 mt-1">Google Maps integration</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {MOCK_PERMIT.conflicts.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm mt-6">
              <h2 className="text-lg font-bold text-slate-900 mb-4">{tr('Conflict Detection Results')}</h2>
              <div className="space-y-4">
                {MOCK_PERMIT.conflicts.map((c, i) => (
                  <div key={i} className={`p-4 rounded-xl border border-l-4 ${
                    c.severity === 'HIGH' ? 'bg-red-50 border-red-200' : 'bg-amber-50 border-amber-200'
                  }`}>
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-xs font-bold uppercase text-red-700">{c.type.replace('_', ' ')}</span>
                      <span className="text-xs font-bold bg-red-100 text-red-600">{c.severity}</span>
                    </div>
                    <p className="text-sm text-slate-700 mb-3">{c.description}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="bg-slate-50 p-3 rounded-lg">
                        <p className="label text-slate-500">Conflicting Work</p>
                        <p className="text-sm font-medium text-slate-900">{c.conflicting_work_id}</p>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-lg">
                        <p className="label text-slate-500">Contractor</p>
                        <p className="text-sm font-medium text-slate-900">{c.contractor}</p>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-lg">
                        <p className="label text-slate-500">Warranty Ends</p>
                        <p className="text-sm font-medium text-slate-900">{c.warranty_end}</p>
                      </div>
                      <div className="bg-red-50 p-3 rounded-lg border border-red-100">
                        <p className="label text-red-700">Estimated Wasted Expenditure</p>
                        <p className="text-sm font-bold text-red-700">Rs {c.wasted_expenditure.toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                ))}

                <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 mt-4">
                  <p className="label text-indigo-700">AI Summary</p>
                  <p className="text-sm text-indigo-700 mb-2">{MOCK_PERMIT.ai_analysis.summary}</p>
                  <p className="text-sm text-indigo-700"><span className="font-bold">Recommendation:</span> {MOCK_PERMIT.ai_analysis.recommendation}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Officer Decision</h2>
            {MOCK_PERMIT.status === 'SUBMITTED' || MOCK_PERMIT.status === 'CONFLICT_DETECTED'
              ? (
                <div className="flex gap-3">
                  <button className="flex-1 px-6 py-3 bg-emerald-700 text-white rounded-xl font-bold shadow-sm shadow-emerald-200/50 hover:bg-emerald-800 transition-all">Approve Permit</button>
                  <button className="flex-1 px-6 py-3 bg-red-700 text-white rounded-xl font-bold shadow-sm shadow-red-200/50 hover:bg-red-800 transition-all">Reject Permit</button>
                </div>
              )
              : (
                <div className="bg-slate-50 p-4 rounded-lg">
                  <p className="text-sm text-slate-700">Decision: {MOCK_PERMIT.officer_decision?.decision || 'Pending'}</p>
                </div>
              )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Nearby Works</h2>
            <div className="bg-slate-50 p-4 rounded-lg">
              <p className="text-sm text-slate-700">{MOCK_PERMIT.ai_analysis.nearby_works_count} nearby work orders found within 50m radius</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}