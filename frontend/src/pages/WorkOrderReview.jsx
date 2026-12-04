import React from 'react';
import { useParams, NavLink } from 'react-router-dom';

const MOCK_WORK_ORDER = {
  id: 'PMC-RW-2024-045',
  type: 'Pothole Repair',
  road: 'Karve Road',
  contractor: 'Sahyadri Infrastructure Pvt. Ltd.',
  contractor_id: 'CONT-001',
  status: 'PENDING_VERIFICATION',
  before_photo: 'https://images.unsplash.com/photo-1590647892753-e832219bf5c3?w=800&q=80',
  after_photo: 'https://images.unsplash.com/photo-1541888946425-d81bb19640f5?w=800&q=80',
  ai_result: {
    damage_still_visible: true,
    repair_quality: 3,
    evidence_quality: 4,
    confidence: 78,
    findings: [
      'Patch edges not properly sealed',
      'Road markings not restored',
      'Surface unevenness visible at repair site',
    ],
    recommendation: 'Contractor should re-do patch sealing and restore road markings.',
  },
};

export default function WorkOrderReview() {
  const { id } = useParams();
  const [reviewing, setReviewing] = React.useState(null);

  const handleReview = async (decision) => {
    setReviewing(decision);
    await new Promise((r) => setTimeout(r, 1500));
    setReviewing(null);
  };

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Repair Verification</h1>
          <p className="text-slate-500 mt-1">{MOCK_WORK_ORDER.id}</p>
        </div>
        <NavLink to="/work-orders" className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2">
          <span className="text-sm">&#8592;</span>
          <span>Back to Work Orders</span>
        </NavLink>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="p-4 bg-slate-50 rounded-xl">
            <p className="label">Work Order ID</p>
            <p className="text-sm font-mono text-slate-900">{MOCK_WORK_ORDER.id}</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl">
            <p className="label">Road</p>
            <p className="text-sm text-slate-800">{MOCK_WORK_ORDER.road}</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl">
            <p className="label">Contractor</p>
            <p className="text-sm text-slate-800">{MOCK_WORK_ORDER.contractor}</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl">
            <p className="label">Status</p>
            <span className="badge border-amber-100 bg-amber-50 text-amber-700">
              Pending Verification
            </span>
          </div>
        </div>

        <div className="mb-6">
          <p className="label">Before & After Photos</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <p className="text-sm font-bold text-slate-600 uppercase mb-3">Before</p>
              <div className="aspect-[4/3] bg-slate-100 rounded-lg overflow-hidden flex items-center justify-center border border-slate-200">
                <img src={MOCK_WORK_ORDER.before_photo} alt="Before" className="w-full h-full object-cover" />
              </div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <p className="text-sm font-bold text-slate-600 uppercase mb-3">After</p>
              <div className="aspect-[4/3] bg-slate-100 rounded-lg overflow-hidden flex items-center justify-center border border-slate-200">
                <img src={MOCK_WORK_ORDER.after_photo} alt="After" className="w-full h-full object-cover" />
              </div>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <p className="label">AI Verification Results</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <p className="label">Damage Still Visible</p>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-600" />
                <span className="text-lg font-bold text-red-600">Yes</span>
              </div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <p className="label">Repair Quality</p>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-slate-900">{MOCK_WORK_ORDER.ai_result.repair_quality}</span>
                <span className="text-xs text-slate-500">/ 5</span>
              </div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <p className="label">AI Confidence</p>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-slate-900">{MOCK_WORK_ORDER.ai_result.confidence}%</span>
                <div className="w-full bg-slate-200 rounded-full h-2 mt-1">
                  <div className="h-full bg-indigo-700 rounded-full" style={{ width: `${MOCK_WORK_ORDER.ai_result.confidence}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4">
            <p className="label">Findings</p>
            <ul className="space-y-2">
              {MOCK_WORK_ORDER.ai_result.findings.map((f, i) => (
                <li key={i} className="flex items-start gap-3 p-3 bg-amber-50 rounded-xl border border-amber-100">
                  <span className="text-amber-600 shrink-0 mt-0.5">&#9888;</span>
                  <span className="text-sm text-amber-800">{f}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6">
          <p className="label">Officer Decision</h2>
          <p className="text-sm text-slate-600 mb-4">Review the AI findings and approve or reject the repair.</p>
          <div className="flex gap-3">
            <button
              onClick={() => handleReview('approve')}
              disabled={reviewing === 'approve'}
              className="flex-1 px-6 py-4 bg-emerald-700 text-white rounded-xl font-bold shadow-sm shadow-emerald-200/50 hover:bg-emerald-800 disabled:opacity-60 transition-all flex items-center gap-2"
            >
              {reviewing === 'approve' ? 'Approving...' : 'Approve Repair'}
            </button>
            <button
              onClick={() => handleReview('reject')}
              disabled={reviewing === 'reject'}
              className="flex-1 px-6 py-4 bg-red-700 text-white rounded-xl font-bold shadow-sm shadow-red-200/50 hover:bg-red-800 disabled:opacity-60 transition-all flex items-center gap-2"
            >
              {reviewing === 'reject' ? 'Rejecting...' : 'Reject Repair'}
            </button>
          </div>
          {MOCK_WORK_ORDER.ai_result.recommendation && (
            <div className="mt-4 p-4 rounded-xl bg-indigo-50 border border-indigo-100">
              <p className="label">AI Recommendation</p>
              <p className="text-sm text-indigo-700">{MOCK_WORK_ORDER.ai_result.recommendation}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}