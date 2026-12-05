import React from 'react';
import { useParams, NavLink } from 'react-router-dom';
import { AlertTriangle, ArrowLeft } from 'lucide-react';
import { useI18n } from '../utils/i18n';

const MOCK_WORK_ORDER = {
  id: 'PMC-RW-2024-045',
  type: 'Pothole Repair',
  road: 'Karve Road',
  contractor: 'Sahyadri Infrastructure Pvt. Ltd.',
  contractor_id: 'CONT-001',
  status: 'PENDING_VERIFICATION',
  before_photo: '/assets/sample-photos/before/pair_001_before.jpg',
  after_photo: '/assets/sample-photos/after/pair_001_after_partial.jpg',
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
  const { tr } = useI18n();
  const { id } = useParams();
  const workOrderId = id || MOCK_WORK_ORDER.id;
  const [reviewing, setReviewing] = React.useState(null);
  const [decisionStatus, setDecisionStatus] = React.useState(MOCK_WORK_ORDER.status);

  const handleReview = async (decision) => {
    setReviewing(decision);
    await new Promise((r) => setTimeout(r, 600));
    setDecisionStatus(decision === 'approve' ? 'VERIFIED' : 'REJECTED');
    setReviewing(null);
  };

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{tr('Repair Verification')}</h1>
          <p className="text-slate-500 mt-1">{workOrderId}</p>
        </div>
        <NavLink to="/work-orders" className="btn-secondary flex items-center gap-2 self-start md:self-auto">
          <ArrowLeft className="w-4 h-4 text-slate-500" strokeWidth={1.75} />
          <span>{tr('Back to Work Orders')}</span>
        </NavLink>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="p-4 bg-slate-50 rounded-xl">
            <p className="label">{tr('Work Order ID')}</p>
            <p className="text-sm font-mono text-slate-900">{workOrderId}</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl">
            <p className="label">{tr('Road')}</p>
            <p className="text-sm text-slate-800">{MOCK_WORK_ORDER.road}</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl">
            <p className="label">{tr('Contractor')}</p>
            <p className="text-sm text-slate-800">{MOCK_WORK_ORDER.contractor}</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl">
            <p className="label">{tr('Status')}</p>
            <span className={`badge ${
              decisionStatus === 'VERIFIED'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : decisionStatus === 'REJECTED'
                ? 'border-red-200 bg-red-50 text-red-700'
                : 'border-amber-100 bg-amber-50 text-amber-700'
            }`}>
              {tr(decisionStatus)}
            </span>
          </div>
        </div>

        <div className="mb-6">
          <p className="label">{tr('Before & After Photos')}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <p className="text-sm font-bold text-slate-600 uppercase mb-3">{tr('Before')}</p>
              <div className="aspect-[4/3] bg-slate-100 rounded-lg overflow-hidden flex items-center justify-center border border-slate-200">
                <img src={MOCK_WORK_ORDER.before_photo} alt="Before" className="w-full h-full object-cover" />
              </div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <p className="text-sm font-bold text-slate-600 uppercase mb-3">{tr('After')}</p>
              <div className="aspect-[4/3] bg-slate-100 rounded-lg overflow-hidden flex items-center justify-center border border-slate-200">
                <img src={MOCK_WORK_ORDER.after_photo} alt="After" className="w-full h-full object-cover" />
              </div>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <p className="label">{tr('AI Verification Results')}</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <p className="label">{tr('Damage Still Visible')}</p>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-600" />
                <span className="text-lg font-bold text-red-600">{tr('Yes')}</span>
              </div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <p className="label">{tr('Repair Quality')}</p>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-slate-900">{MOCK_WORK_ORDER.ai_result.repair_quality}</span>
                <span className="text-xs text-slate-500">/ 5</span>
              </div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <p className="label">{tr('AI Confidence')}</p>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-slate-900">{MOCK_WORK_ORDER.ai_result.confidence}%</span>
                <div className="w-full bg-slate-200 rounded-full h-2 mt-1">
                  <div className="h-full bg-indigo-700 rounded-full" style={{ width: `${MOCK_WORK_ORDER.ai_result.confidence}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4">
            <p className="label">{tr('Findings')}</p>
            <ul className="space-y-2">
              {MOCK_WORK_ORDER.ai_result.findings.map((f, i) => (
                <li key={i} className="flex items-start gap-3 p-3 bg-amber-50/70 rounded-xl border border-amber-200/70">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" strokeWidth={1.75} />
                  <span className="text-sm text-amber-900">{f}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6">
          <p className="label">{tr('Officer Decision')}</p>
          <p className="text-sm text-slate-600 mb-4">{tr('Review the AI findings and approve or reject the repair.')}</p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => handleReview('approve')}
              disabled={reviewing === 'approve'}
              className="flex-1 px-6 py-4 bg-emerald-700 text-white rounded-xl font-bold shadow-sm shadow-emerald-200/50 hover:bg-emerald-800 disabled:opacity-60 transition-all flex items-center justify-center gap-2"
            >
              {reviewing === 'approve' ? tr('Approving...') : tr('Approve Repair')}
            </button>
            <button
              type="button"
              onClick={() => handleReview('reject')}
              disabled={reviewing === 'reject'}
              className="flex-1 px-6 py-4 bg-red-700 text-white rounded-xl font-bold shadow-sm shadow-red-200/50 hover:bg-red-800 disabled:opacity-60 transition-all flex items-center justify-center gap-2"
            >
              {reviewing === 'reject' ? tr('Rejecting...') : tr('Reject Repair')}
            </button>
          </div>
          {MOCK_WORK_ORDER.ai_result.recommendation && (
            <div className="mt-4 p-4 rounded-xl bg-indigo-50 border border-indigo-100">
              <p className="label">{tr('AI Recommendation')}</p>
              <p className="text-sm text-indigo-700">{MOCK_WORK_ORDER.ai_result.recommendation}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}