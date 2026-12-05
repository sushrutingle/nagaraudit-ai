import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Hourglass,
  MapPin,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { useI18n } from '../utils/i18n';

const STAT_CARDS = [
  { title: 'Assigned Inspections', value: '12', delta: '+3', Icon: ClipboardCheck },
  { title: 'Pending Verification', value: '5', delta: '+2', Icon: Hourglass },
  { title: 'Approved Today', value: '8', delta: '+4', Icon: CheckCircle2 },
  { title: 'Rejected Today', value: '2', delta: '0', Icon: XCircle },
  { title: 'Field Visits', value: '15', delta: '+6', Icon: MapPin },
  { title: 'Avg Time on Site', value: '24 min', delta: '-5', Icon: Clock },
];

const MY_INSPECTIONS = [
  { id: 'PMC-RW-2024-045', road: 'Karve Road', type: 'Pothole Repair', status: 'PENDING_VERIFICATION', location: 'Near Deccan Gymkhana', due: 'Jul 22' },
  { id: 'PMC-RW-2024-052', road: 'FC Road', type: 'Resurfacing', status: 'SCHEDULED', location: 'University Circle', due: 'Jul 23' },
  { id: 'PMC-RW-2024-061', road: 'Sinhagad Road', type: 'Drainage Repair', status: 'IN_PROGRESS', location: 'Ambil Odha Basin', due: 'Jul 21' },
];

const STATUS_BADGE_CLASSES = {
  PENDING_VERIFICATION: 'border-amber-200 bg-amber-50 text-amber-700',
  SCHEDULED: 'border-slate-200 bg-slate-100 text-slate-700',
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
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">{tr('Inspector Dashboard')}</h1>
          <p className="text-sm text-slate-500 mt-1">{tr('Field Inspections & Repair Verification')}</p>
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          className="btn-secondary flex items-center gap-2 self-start md:self-auto"
        >
          <RefreshCw className={`w-4 h-4 text-slate-500 ${refreshing ? 'animate-spin' : ''}`} strokeWidth={1.75} />
          <span>{refreshing ? tr('Refreshing...') : tr('Refresh')}</span>
        </button>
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
                <div className={`mt-2 text-xs font-medium tabular-nums ${card.delta.startsWith('-') ? 'text-emerald-700' : 'text-slate-500'}`}>
                  {card.delta}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="card">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-semibold text-slate-900">{tr('Assigned Inspections')}</h2>
              <NavLink
                to="/work-orders"
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
              >
                <span>{tr('View All')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </NavLink>
            </div>
            <div className="space-y-3">
              {MY_INSPECTIONS.map((insp) => (
                <div key={insp.id} className="p-4 rounded-xl border border-slate-200/80 bg-white hover:border-slate-300 transition-colors">
                  <div className="flex items-center justify-between mb-1.5">
                    <NavLink to={`/work-orders/${insp.id}`} className="text-xs font-mono font-semibold text-indigo-600 hover:underline">
                      {insp.id}
                    </NavLink>
                    <span className={`badge ${STATUS_BADGE_CLASSES[insp.status] || 'border-slate-200 bg-slate-50 text-slate-700'}`}>
                      {tr(insp.status)}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-900 mb-0.5">{insp.road}</p>
                  <p className="text-xs text-slate-500">{insp.type} &bull; {insp.location}</p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-xs text-slate-500">{tr('Due')}: {insp.due}</span>
                    <div className="flex items-center gap-4">
                      <NavLink to={`/work-orders/${insp.id}`} className="text-xs font-medium text-slate-600 hover:text-slate-900 hover:underline">
                        {tr('View Details')}
                      </NavLink>
                      <NavLink
                        to={`/work-orders/${insp.id}/review`}
                        className="text-xs font-medium text-indigo-600 hover:underline inline-flex items-center gap-1"
                      >
                        <span>{tr('Inspect')}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </NavLink>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1 space-y-6">
          <div className="card">
            <h2 className="text-base font-semibold text-slate-900 mb-4">{tr("Today's Route")}</h2>
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200">
                <h3 className="text-sm font-semibold text-slate-900 mb-1">Karve Road &mdash; Pothole Repair</h3>
                <p className="text-xs text-slate-600 mb-3">Verify patch quality and road marking restoration.</p>
                <NavLink to="/work-orders/PMC-RW-2024-045/review" className="btn-primary block w-full text-center text-xs py-2">
                  {tr('Start Inspection')}
                </NavLink>
              </div>
              <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200">
                <h3 className="text-sm font-semibold text-slate-900 mb-1">FC Road &mdash; Resurfacing</h3>
                <p className="text-xs text-slate-600 mb-3">Scheduled for tomorrow morning.</p>
                <NavLink to="/work-orders/PMC-RW-2024-052" className="btn-secondary block w-full text-center text-xs py-2">
                  {tr('View Details')}
                </NavLink>
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="text-base font-semibold text-slate-900 mb-3">{tr('Inspection Checklist')}</h2>
            <ul className="space-y-1.5">
              {checklist.map((item, i) => (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => toggleChecklistItem(i)}
                    className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 text-left transition-colors"
                  >
                    <span
                      className={`w-4 h-4 rounded border shrink-0 flex items-center justify-center ${
                        item.done
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : 'border-slate-300 bg-white text-transparent'
                      }`}
                    >
                      <Check className="w-3 h-3" strokeWidth={2.5} />
                    </span>
                    <span className={`text-sm ${item.done ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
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
