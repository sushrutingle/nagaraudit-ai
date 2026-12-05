import React from 'react';
import { useParams, NavLink } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { useI18n } from '../utils/i18n';

const MOCK_COMPLAINT = {
  id: 'PMC-GR-2024-0142',
  category: 'Pothole',
  subcategory: 'Major Pothole',
  description: 'Large pothole on Karve Road near Deccan Gymkhana causing vehicle damage and traffic issues.',
  priority: 'HIGH',
  status: 'ASSIGNED',
  location: {
    road: 'Karve Road',
    ward: 'Kothrud-Bavdhan',
    address: 'Karve Road, near Deccan Gymkhana, Pune 411004',
  },
  citizen: {
    name: 'Ramesh Kulkarni',
    phone: '+91 98230 00001',
  },
  assigned_department: 'Road Department',
  assigned_officer: 'Officer Priya Deshmukh',
  sla_deadline: 'Jul 22, 2024',
  ai_classification: { category: 'Pothole', priority: 'HIGH', confidence: 92 },
  created_at: 'Jul 15, 2024',
  updated_at: 'Jul 20, 2024',
  related_work: 'PMC-RW-2024-045',
};

export default function ComplaintDetail() {
  const { tr } = useI18n();
  const { id } = useParams();
  const complaints = useStore((state) => state.complaints);
  const stored = complaints.find((c) => c.id === id);
  const complaint = stored
    ? {
        ...MOCK_COMPLAINT,
        id: stored.id,
        category: stored.category,
        description: stored.desc,
        priority: stored.priority,
        status: stored.status,
        location: {
          road: stored.road,
          ward: stored.ward,
          address: `${stored.road}, ${stored.ward}, Pune`,
        },
        ai_classification: stored.ai_classification || MOCK_COMPLAINT.ai_classification,
        photos: stored.photos || [],
      }
    : { ...MOCK_COMPLAINT, photos: [] };

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{tr('Complaint Detail')}</h1>
          <p className="text-slate-500 mt-1">{complaint.id}</p>
        </div>
        <NavLink to="/complaints" className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2">
          <span className="text-sm">&#8592;</span>
          <span>{tr('Back to Complaints')}</span>
        </NavLink>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="label">{tr('Category')}</p>
                <p className="text-sm text-slate-800">{complaint.category}</p>
                <p className="label mt-4">{tr('Description')}</p>
                <p className="text-sm text-slate-800">{complaint.description}</p>
              </div>
              <div>
                <p className="label">{tr('Priority')}</p>
                <span className="badge border-red-100 bg-red-50 text-red-700">{tr(complaint.priority)}</span>
                <p className="label mt-4">{tr('Status')}</p>
                <span className="badge border-amber-100 bg-amber-50 text-amber-700">
                  {tr(complaint.status)}
                </span>
                <p className="label mt-4">{tr('Assigned Department')}</p>
                <p className="text-sm text-slate-800">{complaint.assigned_department}</p>
                <p className="label mt-4">{tr('Assigned Officer')}</p>
                <p className="text-sm text-slate-800">{complaint.assigned_officer}</p>
              </div>
            </div>

            {complaint.photos.length > 0 && (
              <div className="mt-6">
                <p className="label">{tr('Uploaded Photos')}</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {complaint.photos.map((src, idx) => (
                    <div key={idx} className="rounded-xl overflow-hidden border border-slate-200 aspect-[4/3]">
                      <img src={src} alt={`Complaint evidence ${idx + 1}`} className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6">
              <p className="label">{tr('Location')}</p>
              <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                <p className="text-sm font-medium text-slate-800">{complaint.location.address}</p>
                <p className="text-xs text-slate-500 mt-1">{tr('Ward')}: {complaint.location.ward}</p>
                <div className="mt-3 h-48 bg-slate-100 rounded-lg border border-slate-200 flex items-center justify-center">
                  <span className="text-xl">&#128205;</span>
                  <span className="ml-2 text-sm text-slate-500">Map preview</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">{tr('Resolution Timeline')}</h2>
              <span className="text-xs text-slate-400">AI-tracked progress</span>
            </div>
            <div className="space-y-4 relative">
              <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-slate-200" />
              {['Submitted', 'Assigned to Road Dept', 'In Progress', 'Work Completed', 'AI Verification', 'Closed'].map((step, i) => (
                <div key={i} className="flex items-start gap-3 pl-8 relative z-10">
                  <div className={`w-3 h-3 rounded-full border-2 ${i < 2 ? 'bg-emerald-600 border-emerald-600' : i === 2 ? 'bg-amber-600 border-amber-600 animate-pulse' : 'bg-slate-200 border-slate-200'}`} />
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-slate-800">{step}</h4>
                    <p className="text-xs text-slate-500">{i === 0 ? 'Jul 15, 9:30 AM' : i === 1 ? 'Jul 15, 10:15 AM' : i === 2 ? 'Jul 18, 2:00 PM' : 'TBD'}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4">{tr('AI Classification')}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <p className="label">{tr('Category')}</p>
                <p className="text-sm text-slate-800">{complaint.ai_classification.category}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <p className="label">{tr('Priority')}</p>
                <p className="text-sm font-bold text-slate-800">{tr(complaint.ai_classification.priority)}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <p className="label">{tr('Confidence')}</p>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-800">{complaint.ai_classification.confidence}%</span>
                  <div className="w-full bg-slate-200 rounded-full h-2 mt-1">
                    <div className="h-full bg-indigo-700 rounded-full" style={{ width: `${complaint.ai_classification.confidence}%` }} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4">{tr('Citizen Information')}</h2>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-indigo-700 flex items-center justify-center text-white text-lg font-bold shadow-sm shadow-indigo-200/50">
                {MOCK_COMPLAINT.citizen.name.charAt(0)}
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800">{MOCK_COMPLAINT.citizen.name}</p>
                <p className="text-xs text-slate-500">{MOCK_COMPLAINT.citizen.phone}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4">{tr('Related Work Order')}</h2>
            <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-100">
              <p className="text-sm font-bold text-indigo-800 mb-1">{MOCK_COMPLAINT.related_work}</p>
              <p className="text-xs text-indigo-700">Pothole repair work assigned to Sahyadri Infrastructure.</p>
              <NavLink to={`/work-orders/${MOCK_COMPLAINT.related_work}`} className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-indigo-700 hover:underline">
                {tr('View Work Order')} <span className="text-xs">&#8594;</span>
              </NavLink>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}