import React from 'react';
import { useStore } from '../store/useStore';
import { getTranslations } from '../utils/i18n';

export default function Settings() {
  const language = useStore((state) => state.language);
  const setLanguage = useStore((state) => state.setLanguage);
  const t = getTranslations(language).settings;

  const [toggles, setToggles] = React.useState({
    email: true,
    sms: false,
    autoAssign: true,
  });

  const systemOptions = [
    { key: 'email', label: 'Email Notifications', desc: 'Receive alerts for SLA breaches' },
    { key: 'sms', label: 'SMS Alerts', desc: 'Critical conflict notifications' },
    { key: 'autoAssign', label: 'Auto-assign Complaints', desc: 'AI-powered department routing' },
  ];

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{t.title}</h1>
          <p className="text-slate-500 mt-1">{t.subtitle}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 mb-6">{t.aiConfig}</h2>
        <div className="space-y-6">
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
            <h3 className="text-sm font-bold text-slate-900 mb-2">Gemini AI Model</h3>
            <p className="text-xs text-slate-500 mb-3">gemini-3.5-flash-lite</p>
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-emerald-700" />
              <span className="text-sm text-slate-600">AI service online</span>
            </div>
          </div>
          <div className="p-4 rounded-xl border border-slate-200">
            <h3 className="text-sm font-bold text-slate-900 mb-1">{t.languageSupport}</h3>
            <p className="text-xs text-slate-500 mb-3">{t.languageDesc}</p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  language === 'en'
                    ? 'bg-indigo-700 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                EN &mdash; English
              </button>
              <button
                type="button"
                onClick={() => setLanguage('mr')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  language === 'mr'
                    ? 'bg-indigo-700 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                MR &mdash; मराठी (Marathi)
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 mb-6">{t.systemSettings}</h2>
        <div className="space-y-4">
          {systemOptions.map((s) => {
            const isOn = toggles[s.key];
            return (
              <div key={s.key} className="flex items-center justify-between p-4 rounded-xl border border-slate-200">
                <div>
                  <p className="text-sm font-medium text-slate-900">{s.label}</p>
                  <p className="text-xs text-slate-500">{s.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setToggles((prev) => ({ ...prev, [s.key]: !prev[s.key] }))}
                  aria-pressed={isOn}
                  className={`relative w-11 h-6 rounded-full transition-colors ${isOn ? 'bg-indigo-700' : 'bg-slate-200'}`}
                >
                  <span
                    className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                      isOn ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 mb-6">{t.dataPrivacy}</h2>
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
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded">{t.compliant}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
