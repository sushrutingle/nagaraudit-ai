import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Hourglass,
  RefreshCw,
  ShieldAlert,
  TrendingUp,
  Upload,
  Wrench,
  X,
} from 'lucide-react';
import { useI18n } from '../utils/i18n';

const STAT_CARDS = [
  { title: 'Active Works', value: '4', change: '+2', Icon: Wrench },
  { title: 'Pending Review', value: '2', change: '+1', Icon: Hourglass },
  { title: 'Completed (30d)', value: '12', change: '+3', Icon: CheckCircle2 },
  { title: 'Performance Score', value: '72.5', change: '+3.2', Icon: TrendingUp },
  { title: 'Warranty Claims', value: '3', change: '+1', Icon: ShieldAlert },
  { title: 'Avg Delay', value: '8.2 days', change: '-1.5', Icon: Clock },
];

const INITIAL_WORK_ORDERS = [
  { id: 'PMC-RW-2024-045', road: 'Karve Road', type: 'Pothole Repair', status: 'IN_PROGRESS', progress: 65, due: 'Jul 25' },
  { id: 'PMC-RW-2024-052', road: 'FC Road', type: 'Resurfacing', status: 'ASSIGNED', progress: 0, due: 'Aug 10' },
  { id: 'PMC-RW-2024-038', road: 'JM Road', type: 'Crack Sealing', status: 'PENDING_REVIEW', progress: 100, due: 'Jul 20' },
  { id: 'PMC-RW-2024-061', road: 'Sinhagad Road', type: 'Drainage Repair', status: 'IN_PROGRESS', progress: 30, due: 'Jul 28' },
];

const STATUS_PILLS = {
  IN_PROGRESS: 'border-amber-200 bg-amber-50 text-amber-700',
  ASSIGNED: 'border-slate-200 bg-slate-100 text-slate-700',
  PENDING_REVIEW: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  COMPLETED: 'border-emerald-200 bg-emerald-50 text-emerald-700',
};

export default function ContractorDashboard() {
  const { language, tr } = useI18n();
  const [workOrders, setWorkOrders] = React.useState(INITIAL_WORK_ORDERS);
  const [refreshing, setRefreshing] = React.useState(false);
  const [uploadModalOpen, setUploadModalOpen] = React.useState(false);
  const [uploadedFiles, setUploadedFiles] = React.useState([]);
  const [uploadSuccess, setUploadSuccess] = React.useState(false);
  const fileInputRef = React.useRef(null);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 400);
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files || []).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) return;
    const previews = files.map((file) => ({
      name: file.name,
      url: URL.createObjectURL(file),
    }));
    setUploadedFiles((prev) => [...prev, ...previews]);
    e.target.value = '';
  };

  const handleSubmitAfterPhotos = () => {
    if (uploadedFiles.length === 0) return;
    setWorkOrders((prev) =>
      prev.map((w) =>
        w.id === 'PMC-RW-2024-045'
          ? { ...w, status: 'PENDING_REVIEW', progress: 100 }
          : w
      )
    );
    setUploadSuccess(true);
  };

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">{tr('Contractor Dashboard')}</h1>
          <p className="text-sm text-slate-500 mt-1">{tr('Sahyadri Infrastructure Pvt. Ltd. — Performance & Work Tracking')}</p>
        </div>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={handleRefresh}
            className="btn-secondary flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 text-slate-500 ${refreshing ? 'animate-spin' : ''}`} strokeWidth={1.75} />
            <span>{refreshing ? tr('Refreshing...') : tr('Refresh')}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {STAT_CARDS.map((card, i) => {
          const Icon = card.Icon;
          return (
            <div
              key={i}
              className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 leading-snug">
                  {tr(card.title)}
                </span>
                <div className="w-7 h-7 rounded-lg bg-slate-100/80 border border-slate-200/60 text-slate-600 flex items-center justify-center shrink-0">
                  <Icon className="w-3.5 h-3.5" strokeWidth={1.75} />
                </div>
              </div>
              <div>
                <div className="text-2xl font-semibold text-slate-900 leading-none tabular-nums">
                  {card.value}
                </div>
                <div className={`mt-2 text-xs font-medium tabular-nums ${card.change.startsWith('-') ? 'text-emerald-700' : 'text-slate-500'}`}>
                  {card.change}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <Wrench className="w-4 h-4 text-slate-500" strokeWidth={1.75} />
                <span>{tr('My Work Orders')}</span>
              </h2>
              <NavLink
                to="/work-orders"
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
              >
                <span>{tr('View All')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </NavLink>
            </div>
            <div className="space-y-3">
              {workOrders.map((w) => (
                <NavLink
                  key={w.id}
                  to={`/work-orders/${w.id}`}
                  className="block p-3.5 rounded-xl border border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50/50 transition-colors"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-mono font-semibold text-indigo-600">{w.id}</span>
                    <span className={`badge ${STATUS_PILLS[w.status] || 'border-slate-200 bg-slate-50 text-slate-700'}`}>
                      {language === 'mr' ? tr(w.status) : w.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-900 mb-0.5">{w.road}</p>
                  <p className="text-xs text-slate-500">{w.type} &bull; Due: {w.due}</p>
                  <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2.5 overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                      style={{ width: `${w.progress}%` }}
                    />
                  </div>
                  <span className="text-xs text-slate-400 mt-1.5 block tabular-nums">{w.progress}% Complete</span>
                </NavLink>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card">
            <h2 className="text-base font-semibold text-slate-900 mb-4">{tr('Performance Breakdown')}</h2>
            <div className="space-y-3">
              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700">{tr('Repeat Repair Rate')}</span>
                  <span className="text-sm font-semibold text-red-700 tabular-nums">21%</span>
                </div>
                <div className="w-full bg-slate-200/80 rounded-full h-1.5">
                  <div className="h-full bg-red-600 rounded-full" style={{ width: '21%' }} />
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700">{tr('SLA Compliance')}</span>
                  <span className="text-sm font-semibold text-emerald-700 tabular-nums">82%</span>
                </div>
                <div className="w-full bg-slate-200/80 rounded-full h-1.5">
                  <div className="h-full bg-emerald-600 rounded-full" style={{ width: '82%' }} />
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700">{tr('AI Flag Rate')}</span>
                  <span className="text-sm font-semibold text-amber-700 tabular-nums">15%</span>
                </div>
                <div className="w-full bg-slate-200/80 rounded-full h-1.5">
                  <div className="h-full bg-amber-600 rounded-full" style={{ width: '15%' }} />
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="text-base font-semibold text-slate-900 mb-4">{tr('Action Required')}</h2>
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200">
                <div className="flex items-center gap-2 mb-1">
                  <AlertTriangle className="w-4 h-4 text-amber-600" strokeWidth={1.75} />
                  <h3 className="text-sm font-semibold text-slate-900">{tr('Work Order Needs Your Photos')}</h3>
                </div>
                <p className="text-xs text-slate-600 mb-3">
                  {uploadSuccess
                    ? 'PMC-RW-2024-045 (Karve Road) completion photos submitted for review.'
                    : 'PMC-RW-2024-045 (Karve Road) is ready for completion evidence upload.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setUploadSuccess(false);
                    setUploadModalOpen(true);
                  }}
                  className="btn-primary w-full flex items-center justify-center gap-2"
                >
                  <Upload className="w-4 h-4" strokeWidth={1.75} />
                  <span>{tr('Upload After Photos')}</span>
                </button>
              </div>
              <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200">
                <h3 className="text-sm font-semibold text-slate-900 mb-1">{tr('Pending Officer Review')}</h3>
                <p className="text-xs text-slate-600 mb-3">PMC-RW-2024-038 (JM Road) is awaiting officer verification.</p>
                <NavLink
                  to="/work-orders/PMC-RW-2024-038/review"
                  className="btn-secondary block w-full text-center"
                >
                  {tr('Check Status')}
                </NavLink>
              </div>
            </div>
          </div>
        </div>
      </div>

      {uploadModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-900">{tr('Upload Completion Photos')}</h3>
                <p className="text-xs text-slate-500">Work Order: PMC-RW-2024-045 (Karve Road)</p>
              </div>
              <button
                type="button"
                onClick={() => setUploadModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {uploadSuccess ? (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
                <p className="text-sm font-medium text-emerald-800">
                  {uploadedFiles.length} completion photo(s) uploaded and queued for AI verification.
                </p>
                <div className="flex gap-2 justify-center">
                  <NavLink to="/work-orders/PMC-RW-2024-045/review" className="btn-primary text-xs py-2 px-3.5">
                    {tr('View Verification')}
                  </NavLink>
                  <button
                    type="button"
                    onClick={() => setUploadModalOpen(false)}
                    className="btn-secondary text-xs py-2 px-3.5"
                  >
                    {tr('Done')}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  className="border border-dashed border-slate-300 rounded-xl p-6 text-center hover:border-indigo-400 hover:bg-slate-50 cursor-pointer transition-colors"
                >
                  <Upload className="w-6 h-6 text-slate-400 mx-auto mb-2" strokeWidth={1.75} />
                  <p className="text-sm font-medium text-slate-700">{tr('Click to select after-repair photos')}</p>
                  <p className="text-xs text-slate-400 mt-1">PNG, JPG, WEBP</p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={handleFileSelect}
                  />
                </div>

                {uploadedFiles.length > 0 && (
                  <div className="grid grid-cols-3 gap-2">
                    {uploadedFiles.map((file, idx) => (
                      <div key={idx} className="relative rounded-lg overflow-hidden border border-slate-200 aspect-square">
                        <img src={file.url} alt={file.name} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setUploadedFiles((prev) => prev.filter((_, i) => i !== idx))}
                          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-slate-900/75 text-white flex items-center justify-center hover:bg-red-600"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setUploadModalOpen(false)} className="btn-secondary">
                    {tr('Cancel')}
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmitAfterPhotos}
                    disabled={uploadedFiles.length === 0}
                    className="btn-primary"
                  >
                    {tr('Submit Evidence')}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
