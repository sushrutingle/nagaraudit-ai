import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { useI18n } from '../utils/i18n';

const ROLES = [
  {
    role: 'ADMIN',
    label: 'Municipal Administrator',
    desc: 'City-wide KPIs, audit reports & contractor oversight',
    icon: '🏛️',
    badgeBg: 'bg-indigo-100 text-indigo-700',
    hoverBorder: 'hover:border-indigo-300',
  },
  {
    role: 'DEPARTMENT_OFFICER',
    label: 'Department Officer',
    desc: 'Manage department complaints, SLAs & excavation permits',
    icon: '👷',
    badgeBg: 'bg-blue-100 text-blue-700',
    hoverBorder: 'hover:border-blue-300',
  },
  {
    role: 'ROAD_INSPECTOR',
    label: 'Road Inspector',
    desc: 'Field inspections, checklist & before/after repair audits',
    icon: '🔍',
    badgeBg: 'bg-emerald-100 text-emerald-700',
    hoverBorder: 'hover:border-emerald-300',
  },
  {
    role: 'CONTRACTOR',
    label: 'Contractor',
    desc: 'Track assigned work orders & upload completion photos',
    icon: '🏗️',
    badgeBg: 'bg-amber-100 text-amber-700',
    hoverBorder: 'hover:border-amber-300',
  },
  {
    role: 'CITIZEN',
    label: 'Citizen',
    desc: 'Report issues via voice or photo & track resolution',
    icon: '👤',
    badgeBg: 'bg-slate-100 text-slate-700',
    hoverBorder: 'hover:border-slate-300',
  },
];

const HIGHLIGHTS = [
  {
    icon: '✨',
    title: 'AI Repair Verification',
    desc: 'Before/after photo analysis & voice reporting in English and Marathi',
  },
  {
    icon: '🚧',
    title: 'Conflict Detection',
    desc: 'Prevent premature road digging during active warranty periods',
  },
  {
    icon: '🗺️',
    title: 'Live Infrastructure Map',
    desc: 'Geospatial tracking across Pune wards with contractor scoring',
  },
];

export default function Login({ onLogin }) {
  const { language, t, tr } = useI18n();
  const setLanguage = useStore((state) => state.setLanguage);
  const navigate = useNavigate();
  const location = useLocation();
  const [loadingRole, setLoadingRole] = React.useState(null);

  const handleLogin = async (roleObj) => {
    if (loadingRole) return;
    setLoadingRole(roleObj.role);
    await new Promise((r) => setTimeout(r, 250));
    setLoadingRole(null);
    onLogin(roleObj.role, roleObj.label);
    const destination = location.state?.from || '/';
    navigate(destination, { replace: true });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-indigo-50/40 to-slate-100 flex items-center justify-center p-4 sm:p-6 md:p-10">
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-xl shadow-slate-200/70 border border-slate-200/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Branding & Highlights Panel */}
        <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-8 md:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-2xl bg-indigo-600/90 border border-indigo-400/30 flex items-center justify-center shadow-lg shadow-indigo-950/50 text-2xl">
                🏛️
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-white">{t.brandTitle}</h1>
                <p className="text-xs font-medium uppercase tracking-widest text-indigo-300">
                  {t.municipalAi}
                </p>
              </div>
            </div>

            <p className="text-lg font-medium text-slate-100 leading-snug mb-8">
              {tr('Municipal Infrastructure Intelligence')}
            </p>

            <div className="space-y-4">
              {HIGHLIGHTS.map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm"
                >
                  <span className="w-9 h-9 rounded-xl bg-indigo-500/20 flex items-center justify-center text-lg shrink-0">
                    {item.icon}
                  </span>
                  <div>
                    <h2 className="text-sm font-semibold text-white">{tr(item.title)}</h2>
                    <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">{tr(item.desc)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 mt-8 pt-6 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
            <span>{tr('Pune Municipal Corporation')}</span>
            <span className="inline-flex items-center gap-1.5 text-emerald-300 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              {t.online}
            </span>
          </div>
        </div>

        {/* Right Role Selector Panel */}
        <div className="lg:col-span-7 p-6 sm:p-8 md:p-10 flex flex-col justify-between bg-white">
          <div>
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                  {tr('Sign in to Workspace')}
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  {tr('Select your role to enter the platform')}
                </p>
              </div>

              <div
                className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5 shrink-0"
                role="group"
                aria-label="Language switcher"
              >
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    language === 'en'
                      ? 'bg-indigo-700 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('mr')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    language === 'mr'
                      ? 'bg-indigo-700 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  मराठी
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {ROLES.map((r) => {
                const isBusy = loadingRole === r.role;
                return (
                  <button
                    type="button"
                    key={r.role}
                    onClick={() => handleLogin(r)}
                    disabled={!!loadingRole}
                    className={`w-full group flex items-center justify-between gap-4 p-4 rounded-2xl border border-slate-200 bg-white text-left transition-all duration-200 ${r.hoverBorder} hover:shadow-md hover:shadow-slate-200/60 hover:-translate-y-0.5 disabled:opacity-60`}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className={`w-11 h-11 rounded-xl ${r.badgeBg} flex items-center justify-center text-xl shrink-0`}>
                        {r.icon}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 group-hover:text-indigo-700 transition-colors">
                          {t.roles[r.role] || r.label}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5 truncate">
                          {tr(r.desc)}
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0 text-slate-400 group-hover:text-indigo-600 transition-colors">
                      {isBusy ? (
                        <span className="block w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <span className="text-base font-semibold">&#8594;</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
            <span>{tr('Demo Mode — No credentials required')}</span>
            <span className="font-medium text-slate-500">EN / मराठी</span>
          </div>
        </div>
      </div>
    </div>
  );
}
