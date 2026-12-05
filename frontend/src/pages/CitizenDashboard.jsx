import React from 'react';
import { NavLink } from 'react-router-dom';
import { useI18n } from '../utils/i18n';

const STAT_CARDS = [
  { title: 'My Complaints', value: '3', delta: '+1', color: 'text-indigo-600', bg: 'bg-indigo-50' },
  { title: 'Resolved', value: '2', delta: '+0', color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { title: 'Open', value: '1', delta: '+1', color: 'text-amber-600', bg: 'bg-amber-50' },
  { title: 'Avg Resolution', value: '6.5 days', delta: '-2.1', color: 'text-indigo-600', bg: 'bg-indigo-50' },
];

const MY_COMPLAINTS = [
  { id: 'PMC-GR-2024-0142', road: 'Karve Road', category: 'Pothole', status: 'IN_PROGRESS', priority: 'HIGH', updated: 'Jul 20, 2024' },
  { id: 'PMC-GR-2024-0151', road: 'Sinhagad Road', category: 'Drainage', status: 'OPEN', priority: 'CRITICAL', updated: 'Jul 22, 2024' },
  { id: 'PMC-GR-2024-0138', road: 'FC Road', category: 'Footpath', status: 'VERIFIED', priority: 'LOW', updated: 'Jul 15, 2024' },
];

const PRIORITY_BADGE = {
  HIGH: 'border-red-100 bg-red-50 text-red-700',
  CRITICAL: 'border-red-200 bg-red-100 text-red-800',
  MEDIUM: 'border-amber-100 bg-amber-50 text-amber-700',
  LOW: 'border-emerald-100 bg-emerald-50 text-emerald-700',
};

export default function CitizenDashboard() {
  const { tr } = useI18n();

  return (
    <div className="p-6 md:p-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{tr('Citizen Dashboard')}</h1>
          <p className="text-slate-500 mt-1">{tr('Track your infrastructure complaints in Pune')}</p>
        </div>
        <NavLink to="/complaints/new" className="px-5 py-2.5 bg-indigo-700 text-white rounded-xl text-sm font-medium shadow-sm shadow-indigo-200/50 hover:bg-indigo-800 transition-all flex items-center gap-2 self-start md:self-auto">
          <span className="text-sm">+</span>
          <span>{tr('Report New Issue')}</span>
        </NavLink>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {STAT_CARDS.map((card, i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className={`text-xs font-bold uppercase ${card.color}`}>{tr(card.title)}</span>
            </div>
            <div className="text-2xl font-bold text-slate-900">{card.value}</div>
            <div className={`mt-1 text-xs ${card.delta.startsWith('+') ? 'text-red-600' : 'text-emerald-600'} font-medium`}>
              {card.delta}
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-slate-900">{tr('My Complaints')}</h2>
          <NavLink to="/complaints" className="text-sm font-medium text-indigo-700 hover:underline">{tr('View All')} &#8594;</NavLink>
        </div>
        <div className="space-y-3">
          {MY_COMPLAINTS.map((c) => (
            <NavLink
              key={c.id}
              to={`/complaints/${c.id}`}
              className="p-3 rounded-xl border border-slate-100 bg-white hover:border-indigo-200 hover:bg-slate-50/50 flex items-center justify-between transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm ${
                  c.status === 'IN_PROGRESS' ? 'bg-amber-100 text-amber-600' :
                  c.status === 'OPEN' ? 'bg-blue-100 text-blue-600' :
                  c.status === 'VERIFIED' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-600'
                }`}>{c.status.charAt(0)}</span>
                <div>
                  <h3 className="text-sm font-bold text-slate-800">{c.id}</h3>
                  <p className="text-xs text-slate-500">{c.road}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`badge ${PRIORITY_BADGE[c.priority] || PRIORITY_BADGE.LOW}`}>
                  {tr(c.priority)}
                </span>
                <span className="text-xs text-slate-500">{c.updated}</span>
              </div>
            </NavLink>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">{tr('How to Report')}</h2>
          <div className="space-y-4">
            {[
              { num: '1', title: 'Open Camera', desc: 'Take a clear photo of the infrastructure issue.' },
              { num: '2', title: 'Describe Issue', desc: 'Tell us what is broken and where it is.' },
              { num: '3', title: 'Track Status', desc: 'Monitor repair progress and AI verification.' },
            ].map((step) => (
              <div key={step.num} className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-indigo-700 flex items-center justify-center text-white text-xs font-bold shrink-0">{step.num}</span>
                <div>
                  <h4 className="text-sm font-bold text-slate-800">{tr(step.title)}</h4>
                  <p className="text-xs text-slate-500">{tr(step.desc)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">{tr('Report Categories')}</h2>
          <div className="grid grid-cols-2 gap-3">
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
                className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100 hover:bg-indigo-50 hover:border-indigo-200 transition-colors"
              >
                <span className="text-sm">{tr(label)}</span>
              </NavLink>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
