import React from 'react';
import { NavLink } from 'react-router-dom';
import { ArrowRight, Calendar, FolderOpen, Plus, Search, SlidersHorizontal } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useI18n } from '../utils/i18n';

const STATUS_CONFIG = {
  OPEN: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  ASSIGNED: { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200' },
  IN_PROGRESS: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
  WORK_COMPLETED: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  VERIFIED: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  CLOSED: { bg: 'bg-slate-50', text: 'text-slate-700', border: 'border-slate-200' },
};

export default function Complaints() {
  const { tr } = useI18n();
  const complaints = useStore((state) => state.complaints);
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
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">{tr('Complaints')}</h1>
          <p className="text-sm text-slate-500 mt-1">{tr('Infrastructure issue tracking and management')}</p>
        </div>
        <NavLink to="/complaints/new" className="btn-primary flex items-center gap-2 self-start md:self-auto">
          <Plus className="w-4 h-4" strokeWidth={1.75} />
          <span>{tr('New Complaint')}</span>
        </NavLink>
      </div>

      <div className="card">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.75} />
            <input
              type="text"
              placeholder={tr('Search by ID, road, or description...')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input pl-9"
            />
          </div>
          <div className="flex gap-2.5">
            <button type="button" className="btn-secondary flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-500" strokeWidth={1.75} />
              <span>{tr('Filter by Date')}</span>
            </button>
            <button type="button" className="btn-secondary px-3" aria-label="Filter options">
              <SlidersHorizontal className="w-4 h-4 text-slate-500" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="table-header">{tr('ID')}</th>
                <th className="table-header">{tr('Road / Area')}</th>
                <th className="table-header">{tr('Category')}</th>
                <th className="table-header">{tr('Status')}</th>
                <th className="table-header">{tr('Priority')}</th>
                <th className="table-header">{tr('SLA')}</th>
                <th className="table-header text-right">{tr('Action')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <FolderOpen className="w-8 h-8 text-slate-400" strokeWidth={1.5} />
                      <h3 className="text-sm font-medium text-slate-900">{tr('No complaints found')}</h3>
                      <p className="text-xs text-slate-500">{tr('Try adjusting your search or filters.')}</p>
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
                        {tr(c.status)}
                      </span>
                    </td>
                    <td className="table-cell text-sm text-slate-700 font-medium">{tr(c.priority)}</td>
                    <td className="table-cell text-sm text-slate-700">{c.sla}</td>
                    <td className="table-cell text-right">
                      <NavLink to={`/complaints/${c.id}`} className="text-indigo-600 font-medium text-sm hover:underline inline-flex items-center gap-1 justify-end">
                        <span>{tr('View Details')}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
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