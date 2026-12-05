import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Building2,
  ClipboardList,
  Construction,
  FilePlus2,
  FileText,
  Landmark,
  LayoutDashboard,
  LogOut,
  Map,
  Repeat,
  Settings,
  ParkingSquare,
  TrainFront,
  Wrench,
  X,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { getTranslations } from '../utils/i18n';

const ICON_MAP = {
  dashboard: LayoutDashboard,
  complaints: FileText,
  myComplaints: FileText,
  newComplaint: FilePlus2,
  workOrders: Wrench,
  myWorkOrders: Wrench,
  permits: Construction,
  contractors: Building2,
  myProfile: Building2,
  map: Map,
  metro: TrainFront,
  parking: ParkingSquare,
  reports: ClipboardList,
  recurring: Repeat,
  settings: Settings,
};

const NAV_ITEMS = {
  ADMIN: [
    { path: '/dashboard', key: 'dashboard' },
    { path: '/complaints', key: 'complaints' },
    { path: '/complaints/new', key: 'newComplaint' },
    { path: '/work-orders', key: 'workOrders' },
    { path: '/permits', key: 'permits' },
    { path: '/contractors', key: 'contractors' },
    { path: '/map', key: 'map' },
    { path: '/metro', key: 'metro' },
    { path: '/parking', key: 'parking' },
    { path: '/reports', key: 'reports' },
    { path: '/analytics/recurring', key: 'recurring' },
    { path: '/settings', key: 'settings' },
  ],
  DEPARTMENT_OFFICER: [
    { path: '/dashboard', key: 'dashboard' },
    { path: '/complaints', key: 'complaints' },
    { path: '/complaints/new', key: 'newComplaint' },
    { path: '/work-orders', key: 'workOrders' },
    { path: '/permits', key: 'permits' },
    { path: '/map', key: 'map' },
    { path: '/metro', key: 'metro' },
    { path: '/parking', key: 'parking' },
    { path: '/reports', key: 'reports' },
    { path: '/analytics/recurring', key: 'recurring' },
  ],
  ROAD_INSPECTOR: [
    { path: '/dashboard', key: 'dashboard' },
    { path: '/complaints', key: 'complaints' },
    { path: '/work-orders', key: 'workOrders' },
    { path: '/map', key: 'map' },
    { path: '/metro', key: 'metro' },
    { path: '/parking', key: 'parking' },
    { path: '/reports', key: 'reports' },
  ],
  CONTRACTOR: [
    { path: '/dashboard', key: 'dashboard' },
    { path: '/work-orders', key: 'myWorkOrders' },
    { path: '/contractors', key: 'myProfile' },
  ],
  CITIZEN: [
    { path: '/dashboard', key: 'dashboard' },
    { path: '/complaints', key: 'myComplaints' },
    { path: '/complaints/new', key: 'newComplaint' },
    { path: '/metro', key: 'metro' },
    { path: '/parking', key: 'parking' },
    { path: '/map', key: 'map' },
  ],
};

export default function Sidebar({ user, roleConfig, logout, mobileOpen = false, onClose }) {
  const language = useStore((state) => state.language);
  const t = getTranslations(language);
  const items = NAV_ITEMS[user?.role || 'CITIZEN'] || NAV_ITEMS.CITIZEN;
  const roleLabel = t.roles[user?.role] || roleConfig.label;

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px] z-40 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed left-0 top-0 h-full w-64 bg-slate-900 text-slate-100 border-r border-slate-800 transform transition-transform duration-200 z-50 flex flex-col ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="px-5 py-5 border-b border-slate-800/90">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700/80 flex items-center justify-center text-indigo-400">
                <Landmark className="w-4 h-4" strokeWidth={1.8} />
              </div>
              <div>
                <span className="text-base font-semibold tracking-tight text-white block leading-none">
                  {t.brandTitle}
                </span>
                <span className="text-[10px] text-slate-400 uppercase tracking-widest mt-1 block">
                  {t.municipalAi}
                </span>
              </div>
            </div>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 md:hidden"
                aria-label="Close navigation"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="mt-4 flex items-center gap-2 px-2.5 py-1.5 bg-slate-800/60 border border-slate-800 rounded-lg">
            <span className={`w-1.5 h-1.5 rounded-full ${roleConfig.color || 'bg-indigo-400'}`} />
            <span className="text-xs font-medium text-slate-200 truncate">{roleLabel}</span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
          {items.map((item) => {
            const Icon = ICON_MAP[item.key] || LayoutDashboard;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive: active }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-colors duration-150 ${
                    active
                      ? 'bg-slate-800 text-white border-l-2 border-indigo-400'
                      : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-100'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                <span className="truncate">{t.nav[item.key]}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-800/90">
          <button
            type="button"
            onClick={() => {
              logout();
              window.location.reload();
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium text-slate-400 hover:bg-slate-800/60 hover:text-slate-100 transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>{t.signOut}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
