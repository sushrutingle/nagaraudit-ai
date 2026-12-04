import React from 'react';

export default function Settings() {
  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Settings</h1>
          <p className="text-slate-500 mt-1">Platform configuration and preferences</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 mb-6">AI Configuration</h2>
        <div className="space-y-6">
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
            <h3 className="text-sm font-bold text-slate-900 mb-2">Gemini AI Model</h3>
            <p className="text-xs text-slate-500 mb-3">gemini-2.5-flash (Free Tier)</p>
            <div className="flex items-center gap-4">
              <span className="w-2 h-2 rounded-full bg-emerald-700" />
              <span className="text-sm text-slate-600">AI service online</span>
            </div>
          </div>
          <div className="p-4 rounded-xl border border-slate-200">
            <h3 className="text-sm font-bold text-slate-900 mb-2">Language Support</h3>
            <p className="text-xs text-slate-500 mb-3">English + Marathi (मराठी)</p>
            <div className="flex gap-3">
              <span className="px-2 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">EN</span>
              <span className="px-2 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">MR</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 mb-6">System Settings</h2>
        <div className="space-y-6">
          {[
            { label: 'Email Notifications', desc: 'Receive alerts for SLA breaches', checked: true },
            { label: 'SMS Alerts', desc: 'Critical conflict notifications', checked: false },
            { label: 'Auto-assign Complaints', desc: 'AI-powered department routing', checked: true },
          ].map((s, i) => (
            <div key={i} className="flex items-center justify-between p-4 rounded-xl border border-slate-200">
              <div>
                <p className="text-sm font-medium text-slate-900">{s.label}</p>
                <p className="text-xs text-slate-500">{s.desc}</p>
              </div>
              <button className={`w-10 h-5 rounded-full transition-colors ${s.checked ? 'bg-indigo-700' : 'bg-slate-200'}`}>
                <span className="absolute left-2 top-1 w-3 h-3 bg-white rounded-full transition-all ${s.checked ? 'translate-x-5' : ''}" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 mb-6">Data & Privacy</h2>
        <div className="space-y-4">
          {[
            { label: 'Data Residency', value: 'Asia-South1 (Mumbai)' },
            { label: 'DPDP Act Compliance', value: 'Digital Personal Data Protection Act' },
          ].map((d, i) => (
            <div key={i} className="flex items-center justify-between p-4 rounded-xl border border-slate-200">
              <div>
                <p className="text-sm font-medium text-slate-900">{d.label}</p>
                <p className="text-xs text-slate-500">{d.value}</p>
              </div>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded">Compliant</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}