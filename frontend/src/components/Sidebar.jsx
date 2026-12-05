import React from 'react';
import { NavLink } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { getTranslations } from '../utils/i18n';

const NAV_ITEMS = {
  ADMIN: [
    { path: '/dashboard', key: 'dashboard', icon: '📊' },
    { path: '/complaints', key: 'complaints', icon: '📝' },
    { path: '/complaints/new', key: 'newComplaint', icon: '➕' },
    { path: '/work-orders', key: 'workOrders', icon: '🔧' },
    { path: '/permits', key: 'permits', icon: '🚧' },
    { path: '/contractors', key: 'contractors', icon: '🏗️' },
    { path: '/map', key: 'map', icon: '🗺️' },
    { path: '/metro', key: 'metro', icon: '🚇' },
    { path: '/parking', key: 'parking', icon: '🅿️' },
    { path: '/reports', key: 'reports', icon: '📋' },
    { path: '/analytics/recurring', key: 'recurring', icon: '🔄' },
    { path: '/settings', key: 'settings', icon: '⚙️' },
  ],
  DEPARTMENT_OFFICER: [
    { path: '/dashboard', key: 'dashboard', icon: '📊' },
    { path: '/complaints', key: 'complaints', icon: '📝' },
    { path: '/complaints/new', key: 'newComplaint', icon: '➕' },
    { path: '/work-orders', key: 'workOrders', icon: '🔧' },
    { path: '/permits', key: 'permits', icon: '🚧' },
    { path: '/map', key: 'map', icon: '🗺️' },
    { path: '/metro', key: 'metro', icon: '🚇' },
    { path: '/parking', key: 'parking', icon: '🅿️' },
    { path: '/reports', key: 'reports', icon: '📋' },
    { path: '/analytics/recurring', key: 'recurring', icon: '🔄' },
  ],
  ROAD_INSPECTOR: [
    { path: '/dashboard', key: 'dashboard', icon: '📊' },
    { path: '/complaints', key: 'complaints', icon: '📝' },
    { path: '/work-orders', key: 'workOrders', icon: '🔧' },
    { path: '/map', key: 'map', icon: '🗺️' },
    { path: '/metro', key: 'metro', icon: '🚇' },
    { path: '/parking', key: 'parking', icon: '🅿️' },
    { path: '/reports', key: 'reports', icon: '📋' },
  ],
  CONTRACTOR: [
    { path: '/dashboard', key: 'dashboard', icon: '📊' },
    { path: '/work-orders', key: 'myWorkOrders', icon: '🔧' },
    { path: '/contractors', key: 'myProfile', icon: '🏗️' },
  ],
  CITIZEN: [
    { path: '/dashboard', key: 'dashboard', icon: '📊' },
    { path: '/complaints', key: 'myComplaints', icon: '📝' },
    { path: '/complaints/new', key: 'newComplaint', icon: '➕' },
    { path: '/metro', key: 'metro', icon: '🚇' },
    { path: '/parking', key: 'parking', icon: '🅿️' },
    { path: '/map', key: 'map', icon: '🗺️' },
  ],
};

export default function Sidebar({ user, roleConfig, logout }) {
  const language = useStore((state) => state.language);
  const t = getTranslations(language);
  const items = NAV_ITEMS[user?.role || 'CITIZEN'] || NAV_ITEMS.CITIZEN;
  const roleLabel = t.roles[user?.role] || roleConfig.label;

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-slate-900 text-white transform -translate-x-full md:translate-x-0 z-50 flex flex-col">
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-2xl">🏛️</span>
          <span className="text-xl font-bold tracking-tight">{t.brandTitle}</span>
        </div>
        <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider">{t.municipalAi}</p>
        <div className="mt-4 flex items-center gap-2 px-2 py-1 bg-slate-800/50 rounded-lg">
          <span className={`w-2 h-2 rounded-full ${roleConfig.color}`} />
          <span className="text-xs font-medium">{roleLabel}</span>
        </div>
      </div>

      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
        {items.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive: active }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                active
                  ? 'bg-indigo-600/20 text-indigo-200 border-r-4 border-indigo-400 shadow-sm shadow-indigo-500/20'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
          >
            <span className="text-lg">{item.icon}</span>
            <span>{t.nav[item.key]}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <button
          type="button"
          onClick={() => { logout(); window.location.reload(); }}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
        >
          <span>🚪</span>
          <span>{t.signOut}</span>
        </button>
      </div>
    </aside>
  );
}
