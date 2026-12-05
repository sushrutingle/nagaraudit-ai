import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Construction,
  FileCheck2,
  FileText,
  Hourglass,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { useI18n } from '../utils/i18n';

const STAT_CARDS = [
  { title: 'My Complaints', value: '142', delta: '+12', Icon: FileText },
  { title: 'In Progress', value: '28', delta: '+5', Icon: Hourglass },
  { title: 'Overdue SLA', value: '6', delta: '-2', Icon: AlertTriangle },
  { title: 'Resolved This Week', value: '34', delta: '+8', Icon: CheckCircle2 },
  { title: 'Active Permits', value: '12', delta: '+3', Icon: Construction },
  { title: 'Avg Resolution', value: '9.2 days', delta: '-1.4', Icon: Clock },
];

const MY_COMPLAINTS = [
  { id: 'PMC-GR-2024-0142', road: 'Karve Road', ward: 'Kothrud-Bavdhan', category: 'Pothole', status: 'IN_PROGRESS', priority: 'HIGH', sla: '3 days left' },
  { id: 'PMC-GR-2024-0145', road: 'FC Road', ward: 'Shivajinagar', category: 'Streetlight', status: 'ASSIGNED', priority: 'MEDIUM', sla: '12 days left' },
  { id: 'PMC-GR-2024-0151', road: 'Sinhagad Road', ward: 'Sinhagad Road', category: 'Drainage', status: 'OPEN', priority: 'CRITICAL', sla: '1 day left' },
  { id: 'PMC-GR-2024-0138', road: 'JM Road', ward: 'Shivajinagar', category: 'Footpath', status: 'VERIFIED', priority: 'LOW', sla: 'Completed' },
];

const PENDING_PERMITS = [
  { id: 'PMC-EXC-2024-089', dept: 'Water Supply', road: 'Karve Road', conflict: 'HIGH', desc: 'Warranty conflict detected' },
  { id: 'PMC-EXC-2024-092', dept: 'Electrical', road: 'FC Road', conflict: 'LOW', desc: 'No conflicts found' },
];

const PRIORITY_BADGE = {
  CRITICAL: 'border-red-200 bg-red-50 text-red-700',
  HIGH: 'border-red-200 bg-red-50 text-red-700',
  MEDIUM: 'border-amber-200 bg-amber-50 text-amber-700',
  LOW: 'border-emerald-200 bg-emerald-50 text-emerald-700',
};

export default function OfficerDashboard() {
  const { tr } = useI18n();
  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">{tr('Officer Dashboard')}</h1>
          <p className="text-sm text-slate-500 mt-1">{tr('Department Operations & SLA Monitoring')}</p>
        </div>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="btn-secondary flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4 text-slate-500" strokeWidth={1.75} />
            <span>{tr('Refresh')}</span>
          </button>
          <NavLink to="/complaints/new" className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" strokeWidth={1.75} />
            <span>{tr('New Complaint')}</span>
          </NavLink>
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
                <div className={`mt-2 text-xs font-medium tabular-nums ${card.delta.startsWith('-') ? 'text-emerald-700' : 'text-slate-500'}`}>
                  {card.delta}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-semibold text-slate-900">{tr('Assigned Complaints')}</h2>
              <NavLink
                to="/complaints"
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
              >
                <span>{tr('View All')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </NavLink>
            </div>
            <div className="space-y-2.5">
              {MY_COMPLAINTS.map((c, i) => (
                <div key={i} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white border border-slate-200/80">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-8 h-8 rounded-lg bg-slate-100/80 border border-slate-200/60 text-slate-600 flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" strokeWidth={1.75} />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-xs font-mono font-semibold text-slate-900">{c.id}</h3>
                      <p className="text-xs text-slate-500 truncate">{c.road}, {c.ward}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className={`badge ${PRIORITY_BADGE[c.priority] || PRIORITY_BADGE.LOW}`}>
                      {tr(c.priority)}
                    </span>
                    <span className="text-xs text-slate-500 hidden sm:inline">{c.sla}</span>
                    <NavLink
                      to={`/complaints/${c.id}`}
                      className="text-xs font-medium text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
                    >
                      <span>Details</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </NavLink>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-semibold text-slate-900">{tr('Excavation Permits')}</h2>
              <NavLink
                to="/permits"
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
              >
                <span>{tr('View All')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </NavLink>
            </div>
            <div className="space-y-2.5">
              {PENDING_PERMITS.map((p, i) => (
                <div key={i} className="p-3.5 rounded-xl border border-slate-200/80 bg-white">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-mono font-semibold text-slate-900 inline-flex items-center gap-1.5">
                      <FileCheck2 className="w-3.5 h-3.5 text-slate-500" />
                      {p.id}
                    </span>
                    <span
                      className={`badge ${
                        p.conflict === 'HIGH'
                          ? 'border-red-200 bg-red-50 text-red-700'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {p.conflict}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700">{p.desc}</p>
                  <p className="text-xs text-slate-500 mt-1">{p.dept} &mdash; {p.road}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1 space-y-6">
          <div className="card p-5">
            <h2 className="text-base font-semibold text-slate-900 mb-4">{tr("Today's Focus")}</h2>
            <div className="space-y-3">
              <div className="p-3.5 rounded-xl bg-red-50/40 border border-red-200/70">
                <h3 className="text-sm font-semibold text-slate-900 mb-1">{tr('SLA Breach Risk')}</h3>
                <p className="text-xs text-slate-600 mb-3">Sinhagad Road drainage complaint is overdue in 1 day.</p>
                <NavLink
                  to="/complaints"
                  className="block text-center w-full px-3 py-2 bg-red-600 text-white text-xs font-medium rounded-lg hover:bg-red-700 transition-colors"
                >
                  {tr('Escalate Now')}
                </NavLink>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200">
                <h3 className="text-sm font-semibold text-slate-900 mb-1">{tr('Warranty Conflict')}</h3>
                <p className="text-xs text-slate-600 mb-3">Karve Road excavation permit conflicts with active warranty.</p>
                <NavLink to="/permits" className="btn-primary block text-center w-full text-xs py-2">
                  {tr('Review Permit')}
                </NavLink>
              </div>
            </div>
          </div>

          <div className="card p-5">
            <h2 className="text-base font-semibold text-slate-900 mb-4">{tr('SLA Compliance')}</h2>
            <div className="w-full bg-slate-100 rounded-full h-2 mb-3">
              <div className="h-2 bg-indigo-600 rounded-full" style={{ width: '78%' }} />
            </div>
            <div className="flex justify-between text-xs text-slate-500 tabular-nums">
              <span>78% On-time</span>
              <span>22% Overdue</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
