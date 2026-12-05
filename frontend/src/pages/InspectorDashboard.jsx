import React from 'react';
import { NavLink } from 'react-router-dom';
import { useI18n } from '../utils/i18n';

const STAT_CARDS = [
  { title: 'Assigned Inspections', value: '12', delta: '+3', color: 'text-blue-600', bg: 'bg-blue-50' },
  { title: 'Pending Verification', value: '5', delta: '+2', color: 'text-amber-600', bg: 'bg-amber-50' },
  { title: 'Approved Today', value: '8', delta: '+4', color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { title: 'Rejected Today', value: '2', delta: '0', color: 'text-red-600', bg: 'bg-red-50' },
  { title: 'Field Visits', value: '15', delta: '+6', color: 'text-indigo-600', bg: 'bg-indigo-50' },
  { title: 'Avg Time on Site', value: '24 min', delta: '-5', color: 'text-indigo-600', bg: 'bg-indigo-50' },
];

const MY_INSPECTIONS = [
  { id: 'PMC-RW-2024-045', road: 'Karve Road', type: 'Pothole Repair', status: 'PENDING_VERIFICATION', location: 'Near Deccan Gymkhana', due: 'Jul 22' },
  { id: 'PMC-RW-2024-052', road: 'FC Road', type: 'Resurfacing', status: 'SCHEDULED', location: 'University Circle', due: 'Jul 23' },
  { id: 'PMC-RW-2024-061', road: 'Sinhagad Road', type: 'Drainage Repair', status: 'IN_PROGRESS', location: 'Ambil Odha Basin', due: 'Jul 21' },
];

const STATUS_BADGE_CLASSES = {
  PENDING_VERIFICATION: 'border-amber-200 bg-amber-50 text-amber-700',
  SCHEDULED: 'border-blue-200 bg-blue-50 text-blue-700',
  IN_PROGRESS: 'border-emerald-200 bg-emerald-50 text-emerald-700',
};

const INITIAL_CHECKLIST = [
  { label: 'Before/After photos captured', done: true },
  { label: 'GPS location verified', done: true },
  { label: 'Patch edges sealed', done: false },
  { label: 'Road markings restored', done: false },
  { label: 'Traffic cones placed', done: true },
];

export default function InspectorDashboard() {
  const { tr } = useI18n();
  const [checklist, setChecklist] = React.useState(INITIAL_CHECKLIST);
  const [refreshing, setRefreshing] = React.useState(false);

  const toggleChecklistItem = (index) => {
    setChecklist((prev) =>
      prev.map((item, i) => (i === index ? { ...item, done: !item.done } : item))
    );
  };

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 400);
  };

  return (
    <div className="p-6 md:p-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{tr('Inspector Dashboard')}</h1>
          <p className="text-slate-500 mt-1">{tr('Field Inspections & Repair Verification')}</p>
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2 self-start md:self-auto"
        >
          <span className={`text-sm ${refreshing ? 'animate-spin' : ''}`}>&#8635;</span>
          <span>{refreshing ? tr('Refreshing...') : tr('Refresh')}</span>
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {STAT_CARDS.map((card, i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between gap-3 group">
            <div className="flex items-start justify-between gap-2">
              <span className={`text-[11px] font-bold uppercase tracking-wide leading-snug ${card.color}`}>{tr(card.title)}</span>
              <div className={`w-8 h-8 rounded-lg ${card.bg} flex items-center justify-center text-xs font-bold shrink-0 group-hover:scale-105 transition-transform`}>
                {card.title.charAt(0)}
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900 leading-none">{card.value}</div>
              <div className={`mt-2 text-xs ${card.delta.startsWith('-') ? 'text-emerald-600' : 'text-indigo-600'} font-semibold`}>
                {card.delta}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-slate-900">{tr('Assigned Inspections')}</h2>
              <NavLink to="/work-orders" className="text-sm font-medium text-indigo-700 hover:underline">{tr('View All')} &#8594;</NavLink>
            </div>
            <div className="space-y-3">
              {MY_INSPECTIONS.map((insp) => (
                <div key={insp.id} className="p-4 rounded-xl border border-slate-200 bg-white hover:border-indigo-200 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <NavLink to={`/work-orders/${insp.id}`} className="text-xs font-mono font-semibold text-indigo-700 hover:underline">
                      {insp.id}
                    </NavLink>
                    <span className={`badge ${STATUS_BADGE_CLASSES[insp.status] || 'border-slate-200 bg-slate-50 text-slate-700'}`}>
                      {tr(insp.status)}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-800 mb-1">{insp.road}</p>
                  <p className="text-xs text-slate-500">{insp.type} &#8226; {insp.location}</p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-xs text-slate-500">{tr('Due')}: {insp.due}</span>
                    <div className="flex items-center gap-4">
                      <NavLink to={`/work-orders/${insp.id}`} className="text-xs font-medium text-slate-600 hover:text-slate-900 hover:underline">
                        {tr('View Details')}
                      </NavLink>
                      <NavLink to={`/work-orders/${insp.id}/review`} className="text-xs font-medium text-indigo-700 hover:underline flex items-center gap-1">
                        {tr('Inspect')} &#8594;
                      </NavLink>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4">{tr("Today's Route")}</h2>
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-100">
                <h3 className="text-sm font-bold text-indigo-800 mb-1">Karve Road &mdash; Pothole Repair</h3>
                <p className="text-xs text-indigo-700 mb-3">Verify patch quality and road marking restoration.</p>
                <NavLink
                  to="/work-orders/PMC-RW-2024-045/review"
                  className="block w-full text-center px-3 py-2 bg-indigo-700 text-white text-sm font-bold rounded-lg hover:bg-indigo-800 transition-colors"
                >
                  {tr('Start Inspection')}
                </NavLink>
              </div>
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100">
                <h3 className="text-sm font-bold text-emerald-800 mb-1">FC Road &mdash; Resurfacing</h3>
                <p className="text-xs text-emerald-700 mb-3">Scheduled for tomorrow morning.</p>
                <NavLink
                  to="/work-orders/PMC-RW-2024-052"
                  className="block w-full text-center px-3 py-2 bg-emerald-700 text-white text-sm font-bold rounded-lg hover:bg-emerald-800 transition-colors"
                >
                  {tr('View Details')}
                </NavLink>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4">{tr('Inspection Checklist')}</h2>
            <ul className="space-y-2">
              {checklist.map((item, i) => (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => toggleChecklistItem(i)}
                    className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 text-left transition-colors"
                  >
                    <span
                      className={`w-5 h-5 rounded-full border shrink-0 flex items-center justify-center text-xs font-bold ${
                        item.done
                          ? 'bg-emerald-700 border-emerald-700 text-white'
                          : 'border-slate-300 bg-white text-transparent'
                      }`}
                    >
                      {'\u2713'}
                    </span>
                    <span className={`text-sm ${item.done ? 'text-slate-500 line-through' : 'text-slate-700'}`}>
                      {tr(item.label)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
