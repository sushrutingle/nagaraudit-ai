import React from 'react';
import { useParams, NavLink } from 'react-router-dom';
import { useI18n } from '../utils/i18n';

const MOCK_CONTRACTOR = {
  id: 'CONT-001',
  name: 'Sahyadri Infrastructure Pvt. Ltd.',
  reg: 'PMC/RC/2023/087',
  category: 'CLASS_A',
  specialization: ['Road Construction', 'Road Resurfacing'],
  phone: '+91 98900 00000',
  score: 72.5,
  total_works: 23,
  completed: 19,
  in_progress: 3,
  delayed: 1,
  total_value: '₹4,58,00,000',
  avg_delay: '8.2 days',
  warranty_claims: 4,
  repeat_rate: '21%',
  sla_compliance: '82%',
  ai_flag_rate: '15%',
  active_warranties: [
    { work_id: 'PMC-RW-2024-045', road: 'Karve Road', warranty_end: 'Jul 20, 2025' },
    { work_id: 'PMC-RW-2024-038', road: 'JM Road', warranty_end: 'Sep 15, 2025' },
  ],
};

export default function ContractorDetail() {
  const { tr } = useI18n();
  const { id } = useParams();

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{tr('Contractor Profile')}</h1>
          <p className="text-slate-500 mt-1">{MOCK_CONTRACTOR.name}</p>
        </div>
        <NavLink to="/contractors" className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2">
          <span className="text-sm">&#8592;</span>
          <span>{tr('Back to Contractors')}</span>
        </NavLink>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-indigo-700 flex items-center justify-center text-white text-2xl font-bold shadow-sm shadow-indigo-200/50">
              {MOCK_CONTRACTOR.name.charAt(0)}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">{MOCK_CONTRACTOR.name}</h2>
              <p className="text-slate-500">{MOCK_CONTRACTOR.reg} &bull; {MOCK_CONTRACTOR.category}</p>
            </div>
          </div>
          <div className="px-4 py-2 rounded-xl border border-slate-200 bg-white">
            <span className="label text-slate-500">{tr('Contact')}</span>
            <p className="text-sm text-slate-800">{MOCK_CONTRACTOR.phone}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-4 bg-white rounded-xl border border-slate-200">
            <p className="label">{tr('Performance Score')}</p>
            <p className="text-2xl font-bold text-slate-900">{MOCK_CONTRACTOR.score}</p>
          </div>
          <div className="p-4 bg-white rounded-xl border border-slate-200">
            <p className="label">{tr('Total Works')}</p>
            <p className="text-2xl font-bold text-slate-900">{MOCK_CONTRACTOR.total_works}</p>
          </div>
          <div className="p-4 bg-white rounded-xl border border-slate-200">
            <p className="label">{tr('Completed')}</p>
            <p className="text-2xl font-bold text-slate-900">{MOCK_CONTRACTOR.completed}</p>
          </div>
          <div className="p-4 bg-white rounded-xl border border-slate-200">
            <p className="label">{tr('Total Value')}</p>
            <p className="text-sm font-bold text-slate-900">{MOCK_CONTRACTOR.total_value}</p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-4 bg-white rounded-xl border border-slate-200">
            <p className="label">{tr('Avg Delay')}</p>
            <p className="text-sm font-bold text-slate-900">{MOCK_CONTRACTOR.avg_delay}</p>
          </div>
          <div className="p-4 bg-white rounded-xl border border-slate-200">
            <p className="label">{tr('Repeat Rate')}</p>
            <p className="text-sm font-bold text-slate-900">{MOCK_CONTRACTOR.repeat_rate}</p>
          </div>
          <div className="p-4 bg-white rounded-xl border border-slate-200">
            <p className="label">{tr('SLA Compliance')}</p>
            <p className="text-sm font-bold text-slate-900">{MOCK_CONTRACTOR.sla_compliance}</p>
          </div>
          <div className="p-4 bg-white rounded-xl border border-slate-200">
            <p className="label">{tr('AI Flag Rate')}</p>
            <p className="text-sm font-bold text-slate-900">{MOCK_CONTRACTOR.ai_flag_rate}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Specializations</h2>
          <div className="flex flex-wrap gap-2">
            {MOCK_CONTRACTOR.specialization.map((s, i) => (
              <span key={i} className="px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                {s}
              </span>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Active Warranties</h2>
          <div className="space-y-3">
            {MOCK_CONTRACTOR.active_warranties.map((w, i) => (
              <div key={i} className="p-3 rounded-xl border border-slate-100 bg-white">
                <p className="text-sm font-medium text-slate-800">{w.work_id}</p>
                <p className="text-xs text-slate-500">{w.road}</p>
                <p className="text-xs text-slate-500 mt-1">Warranty until: {w.warranty_end}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}