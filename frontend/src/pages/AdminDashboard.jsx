import React from 'react';
import { NavLink } from 'react-router-dom';

const STAT_CARDS = [
  { title: 'Total Complaints', value: '12,847', delta: '+12%', deltaColor: 'text-amber-600', iconColor: 'bg-slate-100' },
  { title: 'Open Complaints', value: '2,341', delta: '-8%', deltaColor: 'text-amber-600', iconColor: 'bg-amber-100' },
  { title: 'Active Conflicts', value: '47', delta: '+3', deltaColor: 'text-red-600', iconColor: 'bg-red-50' },
  { title: 'AI Flagged Repairs', value: '156', delta: '+24%', deltaColor: 'text-blue-600', iconColor: 'bg-blue-50' },
  { title: 'Warranty Expiring', value: '89', delta: '+15%', deltaColor: 'text-indigo-600', iconColor: 'bg-indigo-50' },
  { title: 'Avg Resolution', value: '11.4 days', delta: '-2.1', deltaColor: 'text-emerald-600', iconColor: 'bg-emerald-50' },
];

const DEPT_WORKLOAD = [
  { name: 'Road Department', count: 3420, pct: 45 },
  { name: 'Water Supply', count: 2100, pct: 28 },
  { name: 'Drainage', count: 1250, pct: 16 },
  { name: 'Electrical', count: 680, pct: 9 },
  { name: 'Solid Waste', count: 397, pct: 5 },
];

const RECENT_ALERTS = [
  { type: 'CONFLICT', title: 'Karve Road excavation conflict', subtitle: 'Water dept permit conflicts with active warranty', severity: 'HIGH', time: '2 min ago' },
  { type: 'REPAIR', title: 'Pothole repair flagged', subtitle: 'Patch inconsistency detected on FC Road', severity: 'MEDIUM', time: '15 min ago' },
  { type: 'SLA', title: 'SLA breach risk', subtitle: '12 complaints approaching deadline', severity: 'HIGH', time: '1 hour ago' },
  { type: 'WARRANTY', title: 'Warranty expiring', subtitle: '5 roads in Kothrud ward expire this week', severity: 'MEDIUM', time: '3 hours ago' },
];

const TOP_CONTRACTORS = [
  { name: 'Sahyadri Infrastructure', score: 72.5, works: 23, repeatRate: '21%', delay: '8.2 days', flag: 'High' },
  { name: 'Deccan Constructions', score: 84.2, works: 18, repeatRate: '8%', delay: '3.1 days', flag: 'Low' },
  { name: 'Pune Builders Ltd.', score: 79.1, works: 15, repeatRate: '12%', delay: '5.4 days', flag: 'Medium' },
  { name: 'Royal Infra', score: 61.3, works: 12, repeatRate: '32%', delay: '12.5 days', flag: 'High' },
];

export default function AdminDashboard() {
  return (
    <div className="p-6 md:p-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Executive Dashboard</h1>
          <p className="text-slate-500 mt-1">Pune Municipal Corporation &mdash; City-wide Infrastructure Intelligence</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 flex items-center gap-2">
            <span className="text-sm">&#8635;</span>
            <span>Refresh Data</span>
          </button>
          <NavLink to="/reports" className="px-5 py-2 bg-indigo-700 text-white rounded-xl text-sm font-medium shadow-sm shadow-indigo-200/50 hover:bg-indigo-800 transition-all flex items-center gap-2">
            <span className="text-sm">&#128218;</span>
            <span>Generate Report</span>
          </NavLink>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {STAT_CARDS.map((card, i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm group hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-10 h-10 rounded-xl ${card.iconColor} flex items-center justify-center text-sm group-hover:scale-110 transition-transform`}>
                {card.title.charAt(0)}
              </div>
              <span className={`text-xs font-bold uppercase ${card.deltaColor}`}>{card.title}</span>
            </div>
            <div className="text-2xl font-bold text-slate-900">{card.value}</div>
            <div className={`mt-1 text-xs ${card.delta.startsWith('+') ? 'text-red-600' : 'text-emerald-600'} font-medium`}>
              {card.delta}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <span className="text-sm font-semibold text-slate-900">Recent AI Alerts</span>
            </h2>
            <div className="space-y-3">
              {RECENT_ALERTS.map((alert, i) => (
                <div key={i} className={`p-3 rounded-xl border-l-3 flex gap-3 ${
                  alert.severity === 'HIGH' ? 'bg-red-50 border-red-200' : 'bg-amber-50 border-amber-200'
                }`}>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    alert.severity === 'HIGH' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'
                  }`}>
                    <span className="text-xs">{alert.type.charAt(0)}</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-bold text-slate-900">{alert.title}</h3>
                    <p className="text-xs text-slate-500">{alert.subtitle}</p>
                    <span className="text-[10px] font-bold uppercase text-slate-400 mt-1 block">{alert.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Quick Actions</h2>
            <div className="space-y-2">
              {['Review Flagged Repairs', 'Approve Excavation Permits', 'Contractor Performance'].map((action, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 cursor-pointer hover:bg-slate-100 transition-colors">
                  <span className="text-sm text-slate-700">{action}</span>
                  <span className="text-xs font-bold text-indigo-600">&#8594;</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-slate-900">Department Workload</h2>
              <span className="text-xs text-slate-400">Complaints by department</span>
            </div>
            <div className="space-y-3">
              {DEPT_WORKLOAD.map((dept, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white border border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center text-xs font-bold text-indigo-700">
                      {dept.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{dept.name}</h3>
                      <span className="text-xs text-slate-500">{dept.count} active complaints</span>
                    </div>
                  </div>
                  <div className="w-full max-w-xs mx-auto h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-700 rounded-full" style={{ width: `${dept.pct}%` }} />
                  </div>
                  <span className="text-sm font-bold text-slate-900">{dept.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Contractor Performance</h2>
            <div className="space-y-3">
              {TOP_CONTRACTORS.map((c, i) => (
                <div key={i} className="p-3 rounded-xl border border-slate-100 bg-white">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-bold text-slate-900">{c.name}</h3>
                    <span className={`text-xs font-bold ${c.flag === 'High' ? 'text-red-600' : c.flag === 'Medium' ? 'text-amber-600' : 'text-emerald-600'}`}>
                      {c.flag} Risk
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-slate-500 block">Score</span>
                      <span className="font-bold text-slate-900">{c.score}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Works</span>
                      <span className="font-bold text-slate-900">{c.works}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Repeat Rate</span>
                      <span className="font-bold text-slate-900">{c.repeatRate}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Avg Delay</span>
                      <span className="font-bold text-slate-900">{c.delay}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}