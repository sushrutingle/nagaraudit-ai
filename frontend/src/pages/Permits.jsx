import React from 'react';
import { NavLink } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useI18n } from '../utils/i18n';

const MOCK_PERMITS = [
  { id: 'PMC-EXC-2024-089', dept: 'Water Supply', road: 'Karve Road', purpose: 'Pipeline repair', status: 'CONFLICT_DETECTED', conflict: 'HIGH' },
  { id: 'PMC-EXC-2024-092', dept: 'Electrical', road: 'FC Road', purpose: 'Cable laying', status: 'APPROVED', conflict: 'LOW' },
  { id: 'PMC-EXC-2024-095', dept: 'Drainage', road: 'Sinhagad Road', purpose: 'Drain cleaning', status: 'SUBMITTED', conflict: 'LOW' },
  { id: 'PMC-EXC-2024-088', dept: 'Water Supply', road: 'Satara Road', purpose: 'Main line leak', status: 'REJECTED', conflict: 'HIGH' },
];

export default function Permits() {
  const { tr } = useI18n();
  const [permits] = React.useState(MOCK_PERMITS);

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{tr('Excavation Permits')}</h1>
          <p className="text-slate-500 mt-1">{tr('Cross-department coordination and conflict detection')}</p>
        </div>
        <NavLink to="/complaints/new" className="px-5 py-2.5 bg-indigo-700 text-white rounded-xl text-sm font-medium shadow-sm shadow-indigo-200/50 hover:bg-indigo-800 transition-all flex items-center gap-2">
          <span className="text-sm">+</span>
          <span>{tr('New Permit')}</span>
        </NavLink>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="table-header">{tr('ID')}</th>
                <th className="table-header">{tr('Department')}</th>
                <th className="table-header">{tr('Road')}</th>
                <th className="table-header">{tr('Purpose')}</th>
                <th className="table-header">{tr('Status')}</th>
                <th className="table-header">{tr('Conflict')}</th>
                <th className="table-header text-right">{tr('Action')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {permits.map((p, i) => (
                <tr key={i} className="hover:bg-slate-50 transition-colors group">
                  <td className="table-cell text-sm font-mono text-slate-900">{p.id}</td>
                  <td className="table-cell text-sm text-slate-800">{p.dept}</td>
                  <td className="table-cell text-sm text-slate-800">{p.road}</td>
                  <td className="table-cell text-sm text-slate-700">{p.purpose}</td>
                  <td className="table-cell">
                    <span className="badge border-slate-100 bg-slate-50 text-slate-700">{tr(p.status)}</span>
                  </td>
                  <td className="table-cell">
                    <span className={`badge ${p.conflict === 'HIGH' ? 'border-red-100 bg-red-50 text-red-700' : 'border-emerald-100 bg-emerald-50 text-emerald-700'}`}>
                      {tr(p.conflict)}
                    </span>
                  </td>
                  <td className="table-cell text-right">
                    <NavLink to={`/permits/${p.id}`} className="text-indigo-600 font-medium text-sm hover:underline inline-flex items-center gap-1 justify-end">
                      <span>{tr('View Details')}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </NavLink>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}