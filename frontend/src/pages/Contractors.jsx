import React from 'react';
import { NavLink } from 'react-router-dom';

const MOCK_CONTRACTORS = [
  { id: 'CONT-001', name: 'Sahyadri Infrastructure', score: 72.5, works: 23, repeatRate: '21%', delay: '8.2 days', flag: 'High', reg: 'PMC/RC/2023/087' },
  { id: 'CONT-002', name: 'Deccan Constructions', score: 84.2, works: 18, repeatRate: '8%', delay: '3.1 days', flag: 'Low', reg: 'PMC/RC/2023/034' },
  { id: 'CONT-003', name: 'Pune Builders Ltd.', score: 79.1, works: 15, repeatRate: '12%', delay: '5.4 days', flag: 'Medium', reg: 'PMC/RC/2023/056' },
  { id: 'CONT-004', name: 'Royal Infra', score: 61.3, works: 12, repeatRate: '32%', delay: '12.5 days', flag: 'High', reg: 'PMC/RC/2023/112' },
  { id: 'CONT-005', name: 'Metro Civil Works', score: 88.7, works: 9, repeatRate: '0%', delay: '2.1 days', flag: 'Low', reg: 'PMC/RC/2023/078' },
];

export default function Contractors() {
  const [contractors] = React.useState(MOCK_CONTRACTORS);

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Contractors</h1>
          <p className="text-slate-500 mt-1">Registered contractors and performance ratings</p>
        </div>
        <button className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2">
          <span className="text-sm">+</span>
          <span>Register Contractor</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="table-header">ID</th>
                <th className="table-header">Name</th>
                <th className="table-header">Score</th>
                <th className="table-header">Works</th>
                <th className="table-header">Repeat Rate</th>
                <th className="table-header">Avg Delay</th>
                <th className="table-header">Risk</th>
                <th className="table-header text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {contractors.map((c, i) => (
                <tr key={i} className="hover:bg-slate-50 transition-colors group">
                  <td className="table-cell text-sm font-mono text-slate-900">{c.id}</td>
                  <td className="table-cell text-sm text-slate-800 font-medium">{c.name}</td>
                  <td className="table-cell text-sm font-bold text-slate-900">{c.score}</td>
                  <td className="table-cell text-sm text-slate-700">{c.works}</td>
                  <td className="table-cell">
                    <span className={`badge border-${c.repeatRate === '32%' ? 'red-100' : c.repeatRate === '21%' ? 'amber-100' : c.repeatRate === '12%' ? 'amber-100' : 'emerald-100'} bg-${c.repeatRate === '32%' ? 'red-50' : c.repeatRate === '21%' ? 'amber-50' : c.repeatRate === '12%' ? 'amber-50' : 'emerald-50'} text-${c.repeatRate === '32%' ? 'red-700' : c.repeatRate === '21%' ? 'amber-700' : c.repeatRate === '12%' ? 'amber-700' : 'emerald-700'}`}>
                      {c.repeatRate}
                    </span>
                  </td>
                  <td className="table-cell text-sm text-slate-700">{c.delay}</td>
                  <td className="table-cell">
                    <span className={`badge border-${c.flag === 'High' ? 'red-100' : c.flag === 'Medium' ? 'amber-100' : 'emerald-100'} bg-${c.flag === 'High' ? 'red-50' : c.flag === 'Medium' ? 'amber-50' : 'emerald-50'} text-${c.flag === 'High' ? 'red-700' : c.flag === 'Medium' ? 'amber-700' : 'emerald-700'}`}>
                      {c.flag}
                    </span>
                  </td>
                  <td className="table-cell text-right">
                    <NavLink to={`/contractors/${c.id}`} className="text-indigo-700 font-medium text-sm hover:underline">Profile &#8594;</NavLink>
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