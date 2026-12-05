import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  FolderOpen,
  Plus,
} from 'lucide-react';
import { useI18n } from '../utils/i18n';

const STAT_CARDS = [
  { title: 'My Complaints', value: '3', delta: '+1', Icon: FileText },
  { title: 'Resolved', value: '2', delta: '0', Icon: CheckCircle2 },
  { title: 'Open', value: '1', delta: '+1', Icon: FolderOpen },
  { title: 'Avg Resolution', value: '6.5 days', delta: '-2.1', Icon: Clock },
];

const MY_COMPLAINTS = [
  { id: 'PMC-GR-2024-0142', road: 'Karve Road', category: 'Pothole', status: 'IN_PROGRESS', priority: 'HIGH', updated: 'Jul 20, 2024' },
  { id: 'PMC-GR-2024-0151', road: 'Sinhagad Road', category: 'Drainage', status: 'OPEN', priority: 'CRITICAL', updated: 'Jul 22, 2024' },
  { id: 'PMC-GR-2024-0138', road: 'FC Road', category: 'Footpath', status: 'VERIFIED', priority: 'LOW', updated: 'Jul 15, 2024' },
];

const PRIORITY_BADGE = {
  HIGH: 'border-red-200 bg-red-50 text-red-700',
  CRITICAL: 'border-red-200 bg-red-50 text-red-700',
  MEDIUM: 'border-amber-200 bg-amber-50 text-amber-700',
  LOW: 'border-emerald-200 bg-emerald-50 text-emerald-700',
};

export default function CitizenDashboard() {
  const { tr } = useI18n();

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">{tr('Citizen Dashboard')}</h1>
          <p className="text-sm text-slate-500 mt-1">{tr('Track your infrastructure complaints in Pune')}</p>
        </div>
        <NavLink to="/complaints/new" className="btn-primary flex items-center gap-2 self-start md:self-auto">
          <Plus className="w-4 h-4" strokeWidth={1.75} />
          <span>{tr('Report New Issue')}</span>
        </NavLink>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {STAT_CARDS.map((card, i) => {
          const Icon = card.Icon;
          return (
            <div
              key={i}
              className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  {tr(card.title)}
                </span>
                <div className="w-7 h-7 rounded-lg bg-slate-100/80 border border-slate-200/60 text-slate-600 flex items-center justify-center shrink-0">
                  <Icon className="w-3.5 h-3.5" strokeWidth={1.75} />
                </div>
              </div>
              <div>
                <div className="text-2xl font-semibold text-slate-900 tabular-nums">{card.value}</div>
                <div className={`mt-1 text-xs font-medium tabular-nums ${card.delta.startsWith('-') ? 'text-emerald-700' : 'text-slate-500'}`}>
                  {card.delta}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-slate-900">{tr('My Complaints')}</h2>
          <NavLink
            to="/complaints"
            className="text-xs font-medium text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
          >
            <span>{tr('View All')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </NavLink>
        </div>
        <div className="space-y-2.5">
          {MY_COMPLAINTS.map((c) => (
            <NavLink
              key={c.id}
              to={`/complaints/${c.id}`}
              className="p-3 rounded-xl border border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50/50 flex items-center justify-between gap-3 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-slate-100/80 border border-slate-200/60 text-slate-600 flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" strokeWidth={1.75} />
                </span>
                <div className="min-w-0">
                  <h3 className="text-xs font-mono font-semibold text-slate-900">{c.id}</h3>
                  <p className="text-xs text-slate-500 truncate">{c.road}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className={`badge ${PRIORITY_BADGE[c.priority] || PRIORITY_BADGE.LOW}`}>
                  {tr(c.priority)}
                </span>
                <span className="text-xs text-slate-500 hidden sm:inline">{c.updated}</span>
              </div>
            </NavLink>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-base font-semibold text-slate-900 mb-4">{tr('How to Report')}</h2>
          <div className="space-y-4">
            {[
              { num: '1', title: 'Open Camera', desc: 'Take a clear photo of the infrastructure issue.' },
              { num: '2', title: 'Describe Issue', desc: 'Tell us what is broken and where it is.' },
              { num: '3', title: 'Track Status', desc: 'Monitor repair progress and AI verification.' },
            ].map((step) => (
              <div key={step.num} className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-full bg-slate-900 flex items-center justify-center text-white text-xs font-semibold shrink-0">
                  {step.num}
                </span>
                <div>
                  <h4 className="text-sm font-medium text-slate-900">{tr(step.title)}</h4>
                  <p className="text-xs text-slate-500">{tr(step.desc)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 className="text-base font-semibold text-slate-900 mb-4">{tr('Report Categories')}</h2>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              'Pothole / Road Damage',
              'Blocked Drain',
              'Broken Streetlight',
              'Damaged Footpath',
              'Missed Garbage',
              'Illegal Dumping',
            ].map((label) => (
              <NavLink
                key={label}
                to="/complaints/new"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 border border-slate-200/70 hover:bg-slate-100/80 transition-colors"
              >
                <span className="text-xs font-medium text-slate-700">{tr(label)}</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              </NavLink>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
