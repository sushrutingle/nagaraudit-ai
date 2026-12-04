import React from 'react';
import { NavLink } from 'react-router-dom';

const MOCK_REPORTS = [
  { id: 'RPT-2024-001', type: 'Repair Verification', work: 'PMC-RW-2024-045', status: 'PENDING', lang: 'EN/MR', generated: 'Jul 22, 2024' },
  { id: 'RPT-2024-002', type: 'Conflict Analysis', work: 'PMC-EXC-2024-089', status: 'APPROVED', lang: 'EN/MR', generated: 'Jul 21, 2024' },
  { id: 'RPT-2024-003', type: 'Contractor Performance', work: 'CONT-001', status: 'PENDING', lang: 'EN', generated: 'Jul 20, 2024' },
  { id: 'RPT-2024-004', type: 'Recurring Failures', work: 'Multiple', status: 'APPROVED', lang: 'EN/MR', generated: 'Jul 18, 2024' },
];

export default function Reports() {
  const [reports] = React.useState(MOCK_REPORTS);

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Audit Reports</h1>
          <p className="text-slate-500 mt-1">Bilingual AI-generated audit reports</p>
        </div>
        <NavLink to="/complaints/new" className="px-5 py-2.5 bg-indigo-700 text-white rounded-xl text-sm font-medium shadow-sm shadow-indigo-200/50 hover:bg-indigo-800 transition-all flex items-center gap-2">
          <span className="text-sm">&#128218;</span>
          <span>Generate Report</span>
        </NavLink>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="table-header">Report ID</th>
                <th className="table-header">Type</th>
                <th className="table-header">Related Work</th>
                <th className="table-header">Status</th>
                <th className="table-header">Languages</th>
                <th className="table-header">Generated</th>
                <th className="table-header text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reports.map((r, i) => (
                <tr key={i} className="hover:bg-slate-50 transition-colors group">
                  <td className="table-cell text-sm font-mono text-slate-900">{r.id}</td>
                  <td className="table-cell text-sm text-slate-800">{r.type}</td>
                  <td className="table-cell text-sm text-slate-700">{r.work}</td>
                  <td className="table-cell">
                    <span className={`badge border-${r.status === 'APPROVED' ? 'emerald-100' : 'amber-100'} bg-${r.status === 'APPROVED' ? 'emerald-50' : 'amber-50'} text-${r.status === 'APPROVED' ? 'emerald-700' : 'amber-700'}`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="table-cell text-sm text-slate-700">{r.lang}</td>
                  <td className="table-cell text-sm text-slate-700">{r.generated}</td>
                  <td className="table-cell text-right">
                    <NavLink to={`/reports/${r.id}`} className="text-indigo-700 font-medium text-sm hover:underline">View &#8594;</NavLink>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Report Types</h2>
          <ul className="space-y-3">
            {['Repair Verification', 'Conflict Analysis', 'Contractor Performance', 'Recurring Failures', 'SLA Compliance', 'Warranty Expiry'].map((t, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
                <span className="text-sm text-slate-700">{t}</span>
                <span className="text-xs font-bold text-indigo-700">AI-Generated</span>
              </div>
            ))}
          </ul>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Bilingual Support</h2>
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50">
              <span className="text-sm">EN</span>
              <div>
                <h4 className="text-sm font-bold text-slate-900">English</h4>
                <p className="text-xs text-slate-500">Standard audit language</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50">
              <span className="text-sm">MR</span>
              <div>
                <h4 className="text-sm font-bold text-slate-900">मराठी (Marathi)</h4>
                <p className="text-xs text-slate-500">Local language support</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}