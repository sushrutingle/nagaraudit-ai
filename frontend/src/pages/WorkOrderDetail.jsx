import React from 'react';
import { useParams, NavLink } from 'react-router-dom';
import { useI18n } from '../utils/i18n';

const MOCK_WO = {
  id: 'PMC-RW-2024-045',
  type: 'Pothole Repair',
  road: 'Karve Road',
  contractor: 'Sahyadri Infrastructure Pvt. Ltd.',
  contractor_id: 'CONT-001',
  amount: '₹1,85,000',
  status: 'IN_PROGRESS',
  started: 'Jul 18, 2024',
  completed: 'Jul 20, 2024',
  warranty: 'Jul 20, 2025',
  progress: 65,
  before_photo: '/assets/sample-photos/before/pair_001_before.jpg',
  after_photo: '/assets/sample-photos/after/pair_001_after_success.jpg',
};

export default function WorkOrderDetail() {
  const { tr } = useI18n();
  const { id } = useParams();
  const workOrderId = id || MOCK_WO.id;

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{tr('Work Order')}</h1>
          <p className="text-slate-500 mt-1">{workOrderId}</p>
        </div>
        <NavLink to="/work-orders" className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2">
          <span className="text-sm">&#8592;</span>
          <span>{tr('Back')}</span>
        </NavLink>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="label">{tr('Work Type')}</p>
                <p className="text-sm text-slate-800">{MOCK_WO.type}</p>
                <p className="label mt-4">{tr('Road')}</p>
                <p className="text-sm text-slate-800">{MOCK_WO.road}</p>
                <p className="label mt-4">{tr('Contractor')}</p>
                <p className="text-sm text-slate-800">{MOCK_WO.contractor}</p>
              </div>
              <div>
                <p className="label">{tr('Sanctioned Amount')}</p>
                <p className="text-sm font-bold text-slate-800">{MOCK_WO.amount}</p>
                <p className="label mt-4">{tr('Warranty Until')}</p>
                <p className="text-sm text-slate-800">{MOCK_WO.warranty}</p>
                <p className="label mt-4">{tr('Status')}</p>
                <span className="badge border-amber-100 bg-amber-50 text-amber-700">{tr(MOCK_WO.status)}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4">{tr('Before & After')}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <p className="text-sm font-bold text-slate-600 uppercase mb-3">{tr('Before')}</p>
                <div className="aspect-[4/3] bg-slate-100 rounded-lg overflow-hidden flex items-center justify-center border border-slate-200">
                  <img src={MOCK_WO.before_photo} alt="Before" className="w-full h-full object-cover" />
                </div>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <p className="text-sm font-bold text-slate-600 uppercase mb-3">{tr('After')}</p>
                <div className="aspect-[4/3] bg-slate-100 rounded-lg overflow-hidden flex items-center justify-center border border-slate-200">
                  <img src={MOCK_WO.after_photo} alt="After" className="w-full h-full object-cover" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4">{tr('Timeline')}</h2>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded">Jul 18</span>
                <div>
                  <p className="text-sm text-slate-800">Work started</p>
                  <p className="text-xs text-slate-500">Pothole repair initiated</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded">Jul 20</span>
                <div>
                  <p className="text-sm text-slate-800">Work completed</p>
                  <p className="text-xs text-slate-500">Repair finished by contractor</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded">Pending</span>
                <div>
                  <p className="text-sm text-slate-800">AI Verification</p>
                  <p className="text-xs text-slate-500">Awaiting officer review</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <h3 className="text-sm font-bold text-slate-600 uppercase mb-3">{tr('Progress')}</h3>
            <div className="w-full bg-slate-200 rounded-full h-2 mb-3">
              <div className="h-full bg-indigo-700 rounded-full" style={{ width: `${MOCK_WO.progress}%` }} />
            </div>
            <div className="flex justify-between text-xs text-slate-500">
              <span>0%</span>
              <span>{MOCK_WO.progress}%</span>
              <span>100%</span>
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <NavLink to="/work-orders" className="flex-1 px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center justify-center gap-2">
              <span className="text-sm">&#128229;</span>
              <span>{tr('All Orders')}</span>
            </NavLink>
            <NavLink
              to={`/work-orders/${workOrderId}/review`}
              className="flex-1 px-4 py-3 bg-indigo-700 text-white rounded-xl text-sm font-medium shadow-sm shadow-indigo-200/50 hover:bg-indigo-800 transition-all flex items-center justify-center gap-2"
            >
              <span className="text-sm">&#128269;</span>
              <span>{tr('Verify Repair')}</span>
            </NavLink>
          </div>
        </div>
      </div>
    </div>
  );
}