import React from 'react';
import {
  AlertTriangle,
  Clock,
  Construction,
  FileText,
  ScanSearch,
  Wrench,
} from 'lucide-react';

export default function KPIRow() {
  const stats = [
    { label: 'Total Complaints', value: '1,247', Icon: FileText },
    { label: 'Open Complaints', value: '342', Icon: Clock },
    { label: 'Overdue SLA', value: '67', Icon: AlertTriangle },
    { label: 'AI Flagged Repairs', value: '12', Icon: ScanSearch },
    { label: 'Active Work Orders', value: '45', Icon: Wrench },
    { label: 'Active Conflicts', value: '8', Icon: Construction },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {stats.map((stat, i) => {
        const Icon = stat.Icon;
        return (
          <div
            key={i}
            className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-slate-500">{stat.label}</span>
              <div className="w-8 h-8 rounded-lg bg-slate-100/80 border border-slate-200/60 text-slate-600 flex items-center justify-center">
                <Icon className="w-4 h-4" strokeWidth={1.75} />
              </div>
            </div>
            <div className="text-2xl font-semibold text-slate-900 tabular-nums tracking-tight">
              {stat.value}
            </div>
          </div>
        );
      })}
    </div>
  );
}
