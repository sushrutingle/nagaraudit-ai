import React from 'react';
import { NavLink } from 'react-router-dom';

const STAT_CARDS = [
  { title: 'My Complaints', value: '142', delta: '+12', color: 'text-blue-600', bg: 'bg-blue-50' },
  { title: 'In Progress', value: '28', delta: '+5', color: 'text-amber-600', bg: 'bg-amber-50' },
  { title: 'Overdue SLA', value: '6', delta: '-2', color: 'text-red-600', bg: 'bg-red-50' },
  { title: 'Resolved This Week', value: '34', delta: '+8', color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { title: 'Active Permits', value: '12', delta: '+3', color: 'text-indigo-600', bg: 'bg-indigo-50' },
  { title: 'Avg Resolution', value: '9.2 days', delta: '-1.4', color: 'text-indigo-600', bg: 'bg-indigo-50' },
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

export default function OfficerDashboard() {
  return (
    <div className="p-6 md:p-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Department Dashboard</h1>
          <p className="text-slate-500 mt-1">Road Department &mdash; Complaint & Work Management</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2">
            <span className="text-sm">&#8635;</span>
            <span>Refresh</span>
          </button>
          <NavLink to="/complaints/new" className="px-5 py-2.5 bg-indigo-700 text-white rounded-xl text-sm font-medium shadow-sm shadow-indigo-200/50 hover:bg-indigo-800 transition-all flex items-center gap-2">
            <span className="text-sm">+</span>
            <span>New Complaint</span>
          </NavLink>
        </div>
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
              <h2 className="text-lg font-bold text-slate-900">My Active Complaints</h2>
              <NavLink to="/complaints" className="text-sm font-medium text-indigo-700 hover:underline">View All &#8594;</NavLink>
            </div>
            <div className="space-y-3">
              {MY_COMPLAINTS.map((c, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white border border-slate-100">
                  <div className="flex items-center gap-3">
                    <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm ${
                      c.status === 'IN_PROGRESS' ? 'bg-amber-100 text-amber-600' :
                      c.status === 'ASSIGNED' ? 'bg-blue-100 text-blue-600' :
                      c.status === 'VERIFIED' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-600'
                    }`}>{c.status.charAt(0)}</span>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{c.id}</h3>
                      <p className="text-xs text-slate-500">{c.road}, {c.ward}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`badge border-${c.priority === 'HIGH' ? 'red-100' : c.priority === 'MEDIUM' ? 'amber-100' : 'emerald-100'} bg-${c.priority === 'HIGH' ? 'red-50' : c.priority === 'MEDIUM' ? 'amber-50' : 'emerald-50'} text-${c.priority === 'HIGH' ? 'red-700' : c.priority === 'MEDIUM' ? 'amber-700' : 'emerald-700'}`}>
                      {c.priority}
                    </span>
                    <span className="text-xs text-slate-500">{c.sla}</span>
                    <NavLink to={`/complaints/${c.id}`} className="text-xs font-medium text-indigo-700 hover:underline flex items-center gap-1">
                      Details &#8594;
                    </NavLink>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm mt-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-slate-900">Pending Excavation Permits</h2>
              <NavLink to="/permits" className="text-sm font-medium text-indigo-700 hover:underline">View All &#8594;</NavLink>
            </div>
            <div className="space-y-3">
              {PENDING_PERMITS.map((p, i) => (
                <div key={i} className="p-3 rounded-xl border border-slate-100 bg-white">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono text-slate-900">{p.id}</span>
                    <span className={`badge border-${p.conflict === 'HIGH' ? 'red-100' : 'emerald-100'} bg-${p.conflict === 'HIGH' ? 'red-50' : 'emerald-50'} text-${p.conflict === 'HIGH' ? 'red-700' : 'emerald-700'}`}>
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

        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Today's Focus</h2>
            <div className="space-y-4">
              <div className="p-3 rounded-xl bg-red-50 border border-red-100">
                <h3 className="text-sm font-bold text-red-900 mb-1">SLA Breach Risk</h2>
                <p className="text-xs text-red-700 mb-3">Sinhagad Road drainage complaint is overdue in 1 day.</p>
                <button className="w-full px-3 py-2 bg-red-700 text-white text-sm font-bold rounded-lg hover:bg-red-800 transition-colors">
                  Escalate Now
                </button>
              </div>
              <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100">
                <h3 className="text-sm font-bold text-indigo-900 mb-1">Warranty Conflict</h2>
                <p className="text-xs text-indigo-700 mb-3">Karve Road excavation permit conflicts with active warranty.</p>
                <button className="w-full px-3 py-2 bg-indigo-700 text-white text-sm font-bold rounded-lg hover:bg-indigo-800 transition-colors">
                  Review Permit
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4">SLA Compliance</h2>
            <div className="w-full bg-slate-200 rounded-full h-2.5 mb-3">
              <div className="h-2.5 bg-emerald-700 rounded-full" style={{ width: '78%' }} />
            </div>
            <div className="flex justify-between text-xs text-slate-500">
              <span>78% On-time</span>
              <span>22% Overdue</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}