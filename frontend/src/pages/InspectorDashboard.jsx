import React from 'react';
import { NavLink } from 'react-router-dom';

const STAT_CARDS = [
  { title: 'Assigned Inspections', value: '12', delta: '+3', color: 'text-blue-600', bg: 'bg-blue-50' },
  { title: 'Pending Verification', value: '5', delta: '+2', color: 'text-amber-600', bg: 'bg-amber-50' },
  { title: 'Approved Today', value: '8', delta: '+4', color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { title: 'Rejected Today', value: '2', delta: '+0', color: 'text-red-600', bg: 'bg-red-50' },
  { title: 'Field Visits', value: '15', delta: '+6', color: 'text-indigo-600', bg: 'bg-indigo-50' },
  { title: 'Avg Time on Site', value: '24 min', delta: '-5', color: 'text-indigo-600', bg: 'bg-indigo-50' },
];

const MY_INSPECTIONS = [
  { id: 'PMC-RW-2024-045', road: 'Karve Road', type: 'Pothole Repair', status: 'PENDING_VERIFICATION', location: 'Near Deccan Gymkhana', due: 'Jul 22' },
  { id: 'PMC-RW-2024-052', road: 'FC Road', type: 'Resurfacing', status: 'SCHEDULED', location: 'University Circle', due: 'Jul 23' },
  { id: 'PMC-RW-2024-061', road: 'Sinhagad Road', type: 'Drainage Repair', status: 'IN_PROGRESS', location: 'Ambil Odha Basin', due: 'Jul 21' },
];

export default function InspectorDashboard() {
  return (
    <div className="p-6 md:p-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Inspector Dashboard</h1>
          <p className="text-slate-500 mt-1">Field Inspections & Repair Verification</p>
        </div>
        <button className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2">
          <span className="text-sm">&#8635;</span>
          <span>Refresh</span>
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {STAT_CARDS.map((card, i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow group">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-10 h-10 rounded-xl ${card.bg} flex items-center justify-center text-sm group-hover:scale-110 transition-transform`}>
                {card.title.charAt(0)}
              </div>
              <span className={`text-xs font-bold uppercase ${card.color}`}>{card.title}</span>
            </div>
            <div className="text-2xl font-bold text-slate-900">{card.value}</div>
            <div className={`mt-1 text-xs ${card.delta.startsWith('+') ? 'text-red-600' : 'text-emerald-600'} font-medium`}>
              {card.delta.startsWith('+') ? `+${card.delta}` : card.delta}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-slate-900">Assigned Inspections</h2>
              <NavLink to="/work-orders" className="text-sm font-medium text-indigo-700 hover:underline">View All &#8594;</NavLink>
            </div>
            <div className="space-y-3">
              {MY_INSPECTIONS.map((insp, idx) => (
                <div key={idx} className="p-3 rounded-xl border border-slate-100 bg-white">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono text-slate-900">{insp.id}</span>
                    <span className={`badge border-${insp.status === 'PENDING_VERIFICATION' ? 'amber-100' : insp.status === 'SCHEDULED' ? 'blue-100' : 'emerald-100'} bg-${insp.status === 'PENDING_VERIFICATION' ? 'amber-50' : insp.status === 'SCHEDULED' ? 'blue-50' : 'emerald-50'} text-${insp.status === 'PENDING_VERIFICATION' ? 'amber-700' : insp.status === 'SCHEDULED' ? 'blue-700' : 'emerald-700'}`}>
                      {insp.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-800 mb-1">{insp.road}</p>
                  <p className="text-xs text-slate-500">{insp.type} &#8226; {insp.location}</p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-xs text-slate-500">Due: {insp.due}</span>
                    <NavLink to={`/work-orders/${insp.id}`} className="text-xs font-medium text-indigo-700 hover:underline flex items-center gap-1">
                      Inspect &#8594;
                    </NavLink>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Today's Route</h2>
            <div className="space-y-4">
              <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100">
                <h3 className="text-sm font-bold text-indigo-800 mb-1">Karve Road &mdash; Pothole Repair</h3>
                <p className="text-xs text-indigo-700 mb-3">Verify patch quality and road marking restoration.</p>
                <button className="w-full px-3 py-2 bg-indigo-700 text-white text-sm font-bold rounded-lg hover:bg-indigo-800 transition-colors">
                  Start Inspection
                </button>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100">
                <h3 className="text-sm font-bold text-emerald-800 mb-1">FC Road &mdash; Resurfacing</h3>
                <p className="text-xs text-emerald-700 mb-3">Scheduled for tomorrow morning.</p>
                <button className="w-full px-3 py-2 bg-emerald-700 text-white text-sm font-bold rounded-lg hover:bg-emerald-800 transition-colors">
                  View Details
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Inspection Checklist</h2>
            <ul className="space-y-3">
              {[
                { label: 'Before/After photos captured', done: true },
                { label: 'GPS location verified', done: true },
                { label: 'Patch edges sealed', done: false },
                { label: 'Road markings restored', done: false },
                { label: 'Traffic cones placed', done: true },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-2">
                  <div className={`w-5 h-5 rounded-full border ${item.done ? 'bg-emerald-700 border-emerald-700' : 'border-slate-300'} flex items-center justify-center text-xs`}>
                    {item.done ? '&#10003;' : ''}
                  </div>
                  <span className={`text-sm ${item.done ? 'text-slate-500 line-through' : 'text-slate-700'}`}>{item.label}</span>
                </div>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}