import React from 'react';
import { NavLink } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useI18n } from '../utils/i18n';

const MOCK_WORK_ORDERS = [
  { id: 'PMC-RW-2024-045', road: 'Karve Road', type: 'Pothole Repair', contractor: 'Sahyadri Infra', status: 'IN_PROGRESS', progress: 65, due: 'Jul 25' },
  { id: 'PMC-RW-2024-052', road: 'FC Road', type: 'Resurfacing', contractor: 'Deccan Constructions', status: 'ASSIGNED', progress: 0, due: 'Aug 10' },
  { id: 'PMC-RW-2024-038', road: 'JM Road', type: 'Crack Sealing', contractor: 'Pune Builders', status: 'PENDING_REVIEW', progress: 100, due: 'Jul 20' },
  { id: 'PMC-RW-2024-061', road: 'Sinhagad Road', type: 'Drainage Repair', contractor: 'Royal Infra', status: 'IN_PROGRESS', progress: 30, due: 'Jul 28' },
  { id: 'PMC-RW-2024-071', road: 'Baner Road', type: 'Footpath Repair', contractor: 'Metro Civil', status: 'COMPLETED', progress: 100, due: 'Jul 15' },
];

export default function WorkOrders() {
  const { tr } = useI18n();
  const [workOrders] = React.useState(MOCK_WORK_ORDERS);

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{tr('Work Orders')}</h1>
          <p className="text-slate-500 mt-1">{tr('Track repair and construction work across Pune')}</p>
        </div>
        <NavLink to="/complaints/new" className="px-5 py-2.5 bg-indigo-700 text-white rounded-xl text-sm font-medium shadow-sm shadow-indigo-200/50 hover:bg-indigo-800 transition-all flex items-center gap-2">
          <span className="text-sm">+</span>
          <span>{tr('Create Work Order')}</span>
        </NavLink>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="table-header">{tr('ID')}</th>
                <th className="table-header">{tr('Road')}</th>
                <th className="table-header">{tr('Work Type')}</th>
                <th className="table-header">{tr('Contractor')}</th>
                <th className="table-header">{tr('Status')}</th>
                <th className="table-header">{tr('Progress')}</th>
                <th className="table-header">{tr('Due')}</th>
                <th className="table-header text-right">{tr('Action')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {workOrders.map((w, i) => (
                <tr key={i} className="hover:bg-slate-50 transition-colors group">
                  <td className="table-cell text-sm font-mono text-slate-900">{w.id}</td>
                  <td className="table-cell text-sm text-slate-800">{w.road}</td>
                  <td className="table-cell text-sm text-slate-700">{w.type}</td>
                  <td className="table-cell text-sm text-slate-700">{w.contractor}</td>
                  <td className="table-cell">
                    <span className="badge border-slate-100 bg-slate-50 text-slate-700">{tr(w.status)}</span>
                  </td>
                  <td className="table-cell">
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div className="h-full bg-indigo-700 rounded-full" style={{ width: `${w.progress}%` }} />
                    </div>
                    <span className="text-xs text-slate-500 mt-1 block">{w.progress}%</span>
                  </td>
                  <td className="table-cell text-sm text-slate-700">{w.due}</td>
                  <td className="table-cell text-right">
                    <NavLink to={`/work-orders/${w.id}`} className="text-indigo-600 font-medium text-sm hover:underline inline-flex items-center gap-1 justify-end">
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