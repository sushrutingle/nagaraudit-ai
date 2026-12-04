import React from 'react';
import { NavLink } from 'react-router-dom';

const MOCK_COMPLAINTS = [
  { id: 'PMC-GR-2024-0142', road: 'Karve Road', ward: 'Kothrud-Bavdhan', category: 'Pothole', status: 'IN_PROGRESS', priority: 'HIGH', sla: '3 days left', desc: 'Large pothole near Deccan Gymkhana' },
  { id: 'PMC-GR-2024-0151', road: 'Sinhagad Road', ward: 'Sinhagad Road', category: 'Drainage', status: 'OPEN', priority: 'CRITICAL', sla: '1 day left', desc: 'Blocked stormwater drain causing waterlogging' },
  { id: 'PMC-GR-2024-0145', road: 'FC Road', ward: 'Shivajinagar', category: 'Streetlight', status: 'ASSIGNED', priority: 'MEDIUM', sla: '12 days left', desc: 'Streetlight not working for 3 nights' },
  { id: 'PMC-GR-2024-0138', road: 'JM Road', ward: 'Shivajinagar', category: 'Footpath', status: 'VERIFIED', priority: 'LOW', sla: 'Completed', desc: 'Broken footpath slab repaired' },
  { id: 'PMC-GR-2024-0167', road: 'Baner Road', ward: 'Aundh-Baner', category: 'Pothole', status: 'OPEN', priority: 'MEDIUM', sla: '5 days left', desc: 'Multiple cracks near Baner Hill' },
];

const STATUS_CONFIG = {
  OPEN: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  ASSIGNED: { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200' },
  IN_PROGRESS: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
  WORK_COMPLETED: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  VERIFIED: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  CLOSED: { bg: 'bg-slate-50', text: 'text-slate-700', border: 'border-slate-200' },
};

export default function Complaints() {
  const [complaints] = React.useState(MOCK_COMPLAINTS);
  const [search, setSearch] = React.useState('');

  const filtered = complaints.filter(c =>
    c.id.toLowerCase().includes(search.toLowerCase()) ||
    c.road.toLowerCase().includes(search.toLowerCase()) ||
    c.desc.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Complaints</h1>
          <p className="text-slate-500 mt-1">Infrastructure issue tracking and management</p>
        </div>
        <NavLink to="/complaints/new" className="px-5 py-2.5 bg-indigo-700 text-white rounded-xl text-sm font-medium shadow-sm shadow-indigo-200/50 hover:bg-indigo-800 transition-all flex items-center gap-2">
          <span className="text-sm">+</span>
          <span>New Complaint</span>
        </NavLink>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="relative w-full md:w-72">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">&#128269;</span>
            <input
              type="text"
              placeholder="Search by ID, road, or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input pl-9"
            />
          </div>
          <div className="flex gap-3 flex-1 max-w-md">
            <button className="flex-1 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2">
              <span className="text-sm">&#128197;</span>
              <span>Filter by Date</span>
            </button>
            <button className="px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-200">
              <span className="text-sm">&#128204;</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="table-header">ID</th>
                <th className="table-header">Road / Area</th>
                <th className="table-header">Category</th>
                <th className="table-header">Status</th>
                <th className="table-header">Priority</th>
                <th className="table-header">SLA</th>
                <th className="table-header text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <span className="text-3xl">&#128450;</span>
                      <h3 className="text-sm font-medium text-slate-900">No complaints found</h3>
                      <p className="text-xs text-slate-500">Try adjusting your search or filters.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((c, i) => (
                  <tr key={i} className="hover:bg-slate-50 transition-colors group">
                    <td className="table-cell text-sm font-mono text-slate-900">{c.id}</td>
                    <td className="table-cell">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-slate-900">{c.road}</span>
                        <span className="text-xs text-slate-400">&#8226; {c.ward}</span>
                      </div>
                    </td>
                    <td className="table-cell text-sm text-slate-700">{c.category}</td>
                    <td className="table-cell">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${STATUS_CONFIG[c.status]?.bg || 'bg-slate-50'} ${STATUS_CONFIG[c.status]?.text || 'text-slate-700'} ${STATUS_CONFIG[c.status]?.border || 'border-slate-200'}`}>
                        {c.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="table-cell text-sm text-slate-700 font-medium">{c.priority}</td>
                    <td className="table-cell text-sm text-slate-700">{c.sla}</td>
                    <td className="table-cell text-right">
                      <NavLink to={`/complaints/${c.id}`} className="text-indigo-700 font-medium text-sm hover:underline flex items-center gap-1">
                        View Details <span className="text-xs">&#8594;</span>
                      </NavLink>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-slate-400 text-right">{filtered.length} of {complaints.length} complaints</p>
      </div>
    </div>
  );
}