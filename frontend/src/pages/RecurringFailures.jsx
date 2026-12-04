import React from 'react';

const RECURRING = [
  { location: 'Karve Road near Deccan Gymkhana', ward: 'Kothrud-Bavdhan', complaints: 5, repairs: 2, contractor: 'Sahyadri Infrastructure', repeatRate: '100%', issue: 'Pothole', risk: 'HIGH' },
  { location: 'FC Road near University Circle', ward: 'Shivajinagar-Ghole Road', complaints: 4, repairs: 1, contractor: 'Deccan Constructions', repeatRate: '50%', issue: 'Surface Cracks', risk: 'MEDIUM' },
  { location: 'Sinhagad Road near Anand Nagar', ward: 'Sinhagad Road', complaints: 6, repairs: 3, contractor: 'Royal Infra', repeatRate: '67%', issue: 'Drainage Blockage', risk: 'HIGH' },
  { location: 'JM Road near Gymkhana', ward: 'Shivajinagar-Ghole Road', complaints: 3, repairs: 1, contractor: 'Pune Builders', repeatRate: '33%', issue: 'Footpath Damage', risk: 'LOW' },
];

export default function RecurringFailures() {
  const [failures] = React.useState(RECURRING);

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Recurring Failures</h1>
          <p className="text-slate-500 mt-1">Locations with repeated infrastructure failures</p>
        </div>
        <button className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2">
          <span className="text-sm">&#128204;</span>
          <span>Export Analysis</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="table-header">Location</th>
                <th className="table-header">Ward</th>
                <th className="table-header">Complaints</th>
                <th className="table-header">Repairs</th>
                <th className="table-header">Contractor</th>
                <th className="table-header">Repeat Rate</th>
                <th className="table-header">Issue</th>
                <th className="table-header">Risk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {failures.map((f, i) => (
                <tr key={i} className="hover:bg-slate-50 transition-colors group">
                  <td className="table-cell text-sm font-medium text-slate-900">{f.location}</td>
                  <td className="table-cell text-sm text-slate-700">{f.ward}</td>
                  <td className="table-cell text-sm text-slate-800 font-bold">{f.complaints}</td>
                  <td className="table-cell text-sm text-slate-800">{f.repairs}</td>
                  <td className="table-cell text-sm text-slate-700">{f.contractor}</td>
                  <td className="table-cell">
                    <span className={`badge border-${f.repeatRate === '100%' ? 'red-100' : f.repeatRate === '50%' ? 'amber-100' : 'emerald-100'} bg-${f.repeatRate === '100%' ? 'red-50' : f.repeatRate === '50%' ? 'amber-50' : 'emerald-50'} text-${f.repeatRate === '100%' ? 'red-700' : f.repeatRate === '50%' ? 'amber-700' : 'emerald-700'}`}>
                      {f.repeatRate}
                    </span>
                  </td>
                  <td className="table-cell text-sm text-slate-700">{f.issue}</td>
                  <td className="table-cell">
                    <span className={`badge border-${f.risk === 'HIGH' ? 'red-100' : f.risk === 'MEDIUM' ? 'amber-100' : 'emerald-100'} bg-${f.risk === 'HIGH' ? 'red-50' : f.risk === 'MEDIUM' ? 'amber-50' : 'emerald-50'} text-${f.risk === 'HIGH' ? 'red-700' : f.risk === 'MEDIUM' ? 'amber-700' : 'emerald-700'}`}>
                      {f.risk}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Insight</h2>
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-100">
            <p className="text-sm text-slate-700">
              <span className="font-bold text-slate-900">Karve Road</span> has a 100% repeat repair rate &mdash; the same contractor has failed twice. Recommend independent technical inspection before next repair.
            </p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Total Wasted Expenditure</h2>
          <div className="p-4 rounded-xl bg-red-50 border border-red-100">
            <p className="text-2xl font-bold text-red-700 mb-1">₹42.5 Lakhs</p>
            <p className="text-xs text-red-600">Estimated cost of repeat repairs at failing locations</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Recommendation</h2>
          <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-100">
            <p className="text-sm text-indigo-700">
              Issue work orders only after root-cause analysis for locations with &gt;50% repeat rate. Consider blacklisting contractors with repeated failures.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}