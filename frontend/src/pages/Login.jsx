import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  GitCompareArrows,
  HardHat,
  Landmark,
  Map,
  SearchCheck,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { useI18n } from '../utils/i18n';

const ROLES = [
  {
    role: 'ADMIN',
    label: 'Municipal Administrator',
    desc: 'City-wide KPIs, audit reports & contractor oversight',
    Icon: Landmark,
  },
  {
    role: 'DEPARTMENT_OFFICER',
    label: 'Department Officer',
    desc: 'Manage department complaints, SLAs & excavation permits',
    Icon: Building2,
  },
  {
    role: 'ROAD_INSPECTOR',
    label: 'Road Inspector',
    desc: 'Field inspections, checklist & before/after repair audits',
    Icon: SearchCheck,
  },
  {
    role: 'CONTRACTOR',
    label: 'Contractor',
    desc: 'Track assigned work orders & upload completion photos',
    Icon: HardHat,
  },
  {
    role: 'CITIZEN',
    label: 'Citizen',
    desc: 'Report issues via voice or photo & track resolution',
    Icon: User,
  },
];

const HIGHLIGHTS = [
  {
    Icon: ShieldCheck,
    title: 'AI Repair Verification',
    desc: 'Before/after photo analysis & voice reporting in English and Marathi',
  },
  {
    Icon: GitCompareArrows,
    title: 'Conflict Detection',
    desc: 'Prevent premature road digging during active warranty periods',
  },
  {
    Icon: Map,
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
    await new Promise((r) => setTimeout(r, 200));
    setLoadingRole(null);
    onLogin(roleObj.role, roleObj.label);
    const destination = location.state?.from || '/';
    navigate(destination, { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-100/80 flex items-center justify-center p-4 sm:p-6 md:p-10">
      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-[0_8px_30px_rgba(15,23,42,0.06)] border border-slate-200/90 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Branding & Highlights Panel */}
        <div className="lg:col-span-5 bg-slate-900 text-white p-8 md:p-10 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-indigo-400">
                <Landmark className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <div>
                <h1 className="text-xl font-semibold tracking-tight text-white">{t.brandTitle}</h1>
                <p className="text-[11px] font-medium uppercase tracking-widest text-slate-400">
                  {t.municipalAi}
                </p>
              </div>
            </div>

            <p className="text-base font-medium text-slate-200 leading-snug mb-8">
              {tr('Municipal Infrastructure Intelligence')}
            </p>

            <div className="space-y-3">
              {HIGHLIGHTS.map((item) => {
                const Icon = item.Icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-3.5 p-3.5 rounded-xl bg-slate-800/50 border border-slate-800"
                  >
                    <span className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-indigo-400 shrink-0">
                      <Icon className="w-4 h-4" strokeWidth={1.75} />
                    </span>
                    <div>
                      <h2 className="text-sm font-semibold text-white">{tr(item.title)}</h2>
                      <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{tr(item.desc)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>{tr('Pune Municipal Corporation')}</span>
            <span className="inline-flex items-center gap-1.5 text-slate-300 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              {t.online}
            </span>
          </div>
        </div>

        {/* Right Role Selector Panel */}
        <div className="lg:col-span-7 p-6 sm:p-8 md:p-10 flex flex-col justify-between bg-white">
          <div>
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl font-semibold text-slate-900 tracking-tight">
                  {tr('Sign in to Workspace')}
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  {tr('Select your role to enter the platform')}
                </p>
              </div>

              <div
                className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 shrink-0"
                role="group"
                aria-label="Language switcher"
              >
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                    language === 'en'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('mr')}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                    language === 'mr'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  मराठी
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {ROLES.map((r) => {
                const isBusy = loadingRole === r.role;
                const Icon = r.Icon;
                return (
                  <button
                    type="button"
                    key={r.role}
                    onClick={() => handleLogin(r)}
                    disabled={!!loadingRole}
                    className="w-full group flex items-center justify-between gap-4 p-3.5 rounded-xl border border-slate-200 bg-white text-left transition-colors duration-150 hover:border-slate-300 hover:bg-slate-50/70 disabled:opacity-60"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200/70 text-slate-600 group-hover:bg-indigo-50 group-hover:border-indigo-200/80 group-hover:text-indigo-700 flex items-center justify-center shrink-0 transition-colors">
                        <Icon className="w-4 h-4" strokeWidth={1.75} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors">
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
                        <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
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
