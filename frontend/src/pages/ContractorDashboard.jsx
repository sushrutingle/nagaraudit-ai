import React from 'react';
import { NavLink } from 'react-router-dom';

const STAT_CARDS = [
  { title: 'Active Works', value: '4', change: '+2', color: 'text-blue-600', bg: 'bg-blue-50', icon: '🔧' },
  { title: 'Pending Review', value: '2', change: '+1', color: 'text-amber-600', bg: 'bg-amber-50', icon: '⏳' },
  { title: 'Completed (30d)', value: '12', change: '+3', color: 'text-emerald-600', bg: 'bg-emerald-50', icon: '✅' },
  { title: 'Performance Score', value: '72.5', change: '+3.2', color: 'text-indigo-600', bg: 'bg-indigo-50', icon: '📈' },
  { title: 'Warranty Claims', value: '3', change: '+1', color: 'text-red-600', bg: 'bg-red-50', icon: '⚠️' },
  { title: 'Avg Delay', value: '8.2 days', change: '-1.5', color: 'text-purple-600', bg: 'bg-purple-50', icon: '⏱️' },
];

const MY_WORK_ORDERS = [
  { id: 'PMC-RW-2024-045', road: 'Karve Road', type: 'Pothole Repair', status: 'IN_PROGRESS', progress: 65, due: 'Jul 25' },
  { id: 'PMC-RW-2024-052', road: 'FC Road', type: 'Resurfacing', status: 'ASSIGNED', progress: 0, due: 'Aug 10' },
  { id: 'PMC-RW-2024-038', road: 'JM Road', type: 'Crack Sealing', status: 'PENDING_REVIEW', progress: 100, due: 'Jul 20' },
  { id: 'PMC-RW-2024-061', road: 'Sinhagad Road', type: 'Drainage Repair', status: 'IN_PROGRESS', progress: 30, due: 'Jul 28' },
];

export default function ContractorDashboard() {
  return (
    <div className="p-6 md:p-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Contractor Dashboard</h1>
          <p className="text-slate-500 mt-1">Sahyadri Infrastructure Pvt. Ltd. — Performance &amp; Work Tracking</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2">
            <span className="text-xl">🔄</span>
            <span>Refresh</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {STAT_CARDS.map((card, i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow group">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-10 h-10 rounded-xl ${card.bg} flex items-center justify-center text-xl group-hover:scale-110 transition-transform`}>
                {card.icon}
              </div>
              <span className={`text-xs font-bold uppercase ${card.color}`}>{card.title}</span>
            </div>
            <div className="text-2xl font-bold text-slate-900">{card.value}</div>
            <div className={`mt-1 text-xs ${card.change.startsWith('+') ? 'text-red-600' : 'text-emerald-600'} font-medium`}>
              {card.change.startsWith('+') ? `+${card.change}` : card.change}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <span className="text-xl">🔧</span>
              <span>My Work Orders</span>
            </h2>
            <div className="space-y-3">
              {MY_WORK_ORDERS.map((w, i) => (
                <div key={i} className="p-3 rounded-xl border border-slate-100 bg-white">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono text-slate-900">{w.id}</span>
                    <span className={`text-xs font-bold ${
                      w.status === 'IN_PROGRESS' ? 'text-amber-600' :
                      w.status === 'ASSIGNED' ? 'text-blue-600' :
                      w.status === 'PENDING_REVIEW' ? 'text-purple-600' : 'text-emerald-600'
                    }`}>{w.status.replace('_', ' ')}</span>
                  </div>
                  <p className="text-sm font-medium text-slate-800 mb-1">{w.road}</p>
                  <p className="text-xs text-slate-500">{w.type} • Due: {w.due}</p>
                  <div className="w-full bg-slate-200 rounded-full h-2 mt-2 overflow-hidden">
                    <div className={`h-full ${
                      w.progress > 66 ? 'bg-emerald-500' : w.progress > 33 ? 'bg-blue-500' : 'bg-amber-500'
                    } rounded-full transition-all duration-500`} style={{ width: `${w.progress}%` }} />
                  </div>
                  <span className="text-xs text-slate-400 mt-1 block">{w.progress}% Complete</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Performance Breakdown</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                <span className="text-sm text-slate-600">Repeat Repair Rate</span>
                <span className="text-sm font-bold text-red-600">21%</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2 mt-1">
                <div className="h-full bg-red-500 rounded-full" style={{ width: '21%' }} />
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                <span className="text-sm text-slate-600">SLA Compliance</span>
                <span className="text-sm font-bold text-emerald-600">82%</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2 mt-1">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: '82%' }} />
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                <span className="text-sm text-slate-600">AI Flag Rate</span>
                <span className="text-sm font-bold text-amber-600">15%</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2 mt-1">
                <div className="h-full bg-amber-500 rounded-full" style={{ width: '15%' }} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Action Required</h2>
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-100">
                <h3 className="text-sm font-bold text-amber-900 mb-1">Work Order Needs Your Photos</h3>
                <p className="text-xs text-amber-700 mb-3">PMC-RW-2024-045 (Karve Road) is ready for completion evidence upload.</p>
                <button className="w-full px-3 py-2 bg-amber-600 text-white text-sm font-bold rounded-lg hover:bg-amber-700 transition-colors">
                  Upload After Photos
                </button>
              </div>
              <div className="p-3 rounded-xl bg-blue-50 border border-blue-100">
                <h3 className="text-sm font-bold text-blue-900 mb-1">Pending Officer Review</h3>
                <p className="text-xs text-blue-700 mb-3">PMC-RW-2024-038 (JM Road) is awaiting officer verification.</p>
                <button className="w-full px-3 py-2 bg-blue-600 text-white text-sm font-bold rounded-lg hover:bg-blue-700 transition-colors">
                  Check Status
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}