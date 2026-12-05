import React from 'react';
import { NavLink } from 'react-router-dom';
import { useI18n } from '../utils/i18n';

const STAT_CARDS = [
  { title: 'Active Works', value: '4', change: '+2', color: 'text-blue-600', bg: 'bg-blue-50', icon: '🔧' },
  { title: 'Pending Review', value: '2', change: '+1', color: 'text-amber-600', bg: 'bg-amber-50', icon: '⏳' },
  { title: 'Completed (30d)', value: '12', change: '+3', color: 'text-emerald-600', bg: 'bg-emerald-50', icon: '✅' },
  { title: 'Performance Score', value: '72.5', change: '+3.2', color: 'text-indigo-600', bg: 'bg-indigo-50', icon: '📈' },
  { title: 'Warranty Claims', value: '3', change: '+1', color: 'text-red-600', bg: 'bg-red-50', icon: '⚠️' },
  { title: 'Avg Delay', value: '8.2 days', change: '-1.5', color: 'text-purple-600', bg: 'bg-purple-50', icon: '⏱️' },
];

const INITIAL_WORK_ORDERS = [
  { id: 'PMC-RW-2024-045', road: 'Karve Road', type: 'Pothole Repair', status: 'IN_PROGRESS', progress: 65, due: 'Jul 25' },
  { id: 'PMC-RW-2024-052', road: 'FC Road', type: 'Resurfacing', status: 'ASSIGNED', progress: 0, due: 'Aug 10' },
  { id: 'PMC-RW-2024-038', road: 'JM Road', type: 'Crack Sealing', status: 'PENDING_REVIEW', progress: 100, due: 'Jul 20' },
  { id: 'PMC-RW-2024-061', road: 'Sinhagad Road', type: 'Drainage Repair', status: 'IN_PROGRESS', progress: 30, due: 'Jul 28' },
];

const STATUS_PILLS = {
  IN_PROGRESS: 'border-amber-200 bg-amber-50 text-amber-700',
  ASSIGNED: 'border-blue-200 bg-blue-50 text-blue-700',
  PENDING_REVIEW: 'border-purple-200 bg-purple-50 text-purple-700',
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
    <div className="p-6 md:p-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{tr('Contractor Dashboard')}</h1>
          <p className="text-slate-500 mt-1">{tr('Sahyadri Infrastructure Pvt. Ltd. — Performance & Work Tracking')}</p>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleRefresh}
            className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 flex items-center gap-2"
          >
            <span className={`text-sm ${refreshing ? 'animate-spin' : ''}`}>&#8635;</span>
            <span>{refreshing ? tr('Refreshing...') : tr('Refresh')}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {STAT_CARDS.map((card, i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between gap-3 group">
            <div className="flex items-start justify-between gap-2">
              <span className={`text-[11px] font-bold uppercase tracking-wide leading-snug ${card.color}`}>
                {tr(card.title)}
              </span>
              <div className={`w-8 h-8 rounded-lg ${card.bg} flex items-center justify-center text-sm shrink-0 group-hover:scale-105 transition-transform`}>
                {card.icon}
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900 leading-none">{card.value}</div>
              <div className={`mt-2 text-xs ${card.change.startsWith('-') ? 'text-emerald-600' : 'text-indigo-600'} font-semibold`}>
                {card.change}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <span className="text-xl">🔧</span>
                <span>{tr('My Work Orders')}</span>
              </h2>
              <NavLink to="/work-orders" className="text-sm font-medium text-indigo-700 hover:underline">
                {tr('View All')} &#8594;
              </NavLink>
            </div>
            <div className="space-y-3">
              {workOrders.map((w) => (
                <NavLink
                  key={w.id}
                  to={`/work-orders/${w.id}`}
                  className="block p-3 rounded-xl border border-slate-100 bg-white hover:border-indigo-200 hover:bg-slate-50/50 transition-colors"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono font-semibold text-indigo-700">{w.id}</span>
                    <span className={`badge ${STATUS_PILLS[w.status] || 'border-slate-200 bg-slate-50 text-slate-700'}`}>
                      {language === 'mr' ? tr(w.status) : w.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-800 mb-1">{w.road}</p>
                  <p className="text-xs text-slate-500">{w.type} • Due: {w.due}</p>
                  <div className="w-full bg-slate-200 rounded-full h-2 mt-2 overflow-hidden">
                    <div className={`h-full ${
                      w.progress > 66 ? 'bg-emerald-500' : w.progress > 33 ? 'bg-blue-500' : 'bg-amber-500'
                    } rounded-full transition-all duration-500`} style={{ width: `${w.progress}%` }} />
                  </div>
                  <span className="text-xs text-slate-400 mt-1 block">{w.progress}% Complete</span>
                </NavLink>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4">{tr('Performance Breakdown')}</h2>
            <div className="space-y-3">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700">{tr('Repeat Repair Rate')}</span>
                  <span className="text-sm font-bold text-red-600">21%</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div className="h-full bg-red-500 rounded-full" style={{ width: '21%' }} />
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700">{tr('SLA Compliance')}</span>
                  <span className="text-sm font-bold text-emerald-600">82%</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: '82%' }} />
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700">{tr('AI Flag Rate')}</span>
                  <span className="text-sm font-bold text-amber-600">15%</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div className="h-full bg-amber-500 rounded-full" style={{ width: '15%' }} />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4">{tr('Action Required')}</h2>
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-100">
                <h3 className="text-sm font-bold text-amber-900 mb-1">{tr('Work Order Needs Your Photos')}</h3>
                <p className="text-xs text-amber-700 mb-3">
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
                  className="w-full px-3 py-2 bg-amber-600 text-white text-sm font-bold rounded-lg hover:bg-amber-700 transition-colors"
                >
                  {tr('Upload After Photos')}
                </button>
              </div>
              <div className="p-3 rounded-xl bg-blue-50 border border-blue-100">
                <h3 className="text-sm font-bold text-blue-900 mb-1">{tr('Pending Officer Review')}</h3>
                <p className="text-xs text-blue-700 mb-3">PMC-RW-2024-038 (JM Road) is awaiting officer verification.</p>
                <NavLink
                  to="/work-orders/PMC-RW-2024-038/review"
                  className="block w-full text-center px-3 py-2 bg-blue-600 text-white text-sm font-bold rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {tr('Check Status')}
                </NavLink>
              </div>
            </div>
          </div>
        </div>
      </div>

      {uploadModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{tr('Upload Completion Photos')}</h3>
                <p className="text-xs text-slate-500">Work Order: PMC-RW-2024-045 (Karve Road)</p>
              </div>
              <button
                type="button"
                onClick={() => setUploadModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 text-xl leading-none"
                aria-label="Close modal"
              >
                &times;
              </button>
            </div>

            {uploadSuccess ? (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
                <p className="text-sm font-semibold text-emerald-800">
                  {uploadedFiles.length} completion photo(s) uploaded and queued for AI verification.
                </p>
                <div className="flex gap-2 justify-center">
                  <NavLink
                    to="/work-orders/PMC-RW-2024-045/review"
                    className="px-4 py-2 bg-indigo-700 text-white rounded-lg text-xs font-bold hover:bg-indigo-800"
                  >
                    {tr('View Verification')}
                  </NavLink>
                  <button
                    type="button"
                    onClick={() => setUploadModalOpen(false)}
                    className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-xs font-bold hover:bg-slate-50"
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
                  className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:border-indigo-400 hover:bg-slate-50 cursor-pointer transition-colors"
                >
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
                          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-slate-900/75 text-white text-xs flex items-center justify-center hover:bg-red-600"
                        >
                          &times;
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setUploadModalOpen(false)}
                    className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    {tr('Cancel')}
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmitAfterPhotos}
                    disabled={uploadedFiles.length === 0}
                    className="px-4 py-2 bg-amber-600 text-white rounded-xl text-sm font-bold hover:bg-amber-700 disabled:opacity-50"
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
