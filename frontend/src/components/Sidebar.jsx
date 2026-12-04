import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useStore } from '../store/useStore';

const NAV_ITEMS = {
  ADMIN: [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/complaints', label: 'Complaints', icon: '📝' },
    { path: '/complaints/new', label: 'New Complaint', icon: '➕' },
    { path: '/work-orders', label: 'Work Orders', icon: '🔧' },
    { path: '/permits', label: 'Excavation Permits', icon: '🚧' },
    { path: '/contractors', label: 'Contractors', icon: '🏗️' },
    { path: '/map', label: 'Map View', icon: '🗺️' },
    { path: '/reports', label: 'Audit Reports', icon: '📋' },
    { path: '/analytics/recurring', label: 'Recurring Failures', icon: '🔄' },
    { path: '/settings', label: 'Settings', icon: '⚙️' },
  ],
  DEPARTMENT_OFFICER: [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/complaints', label: 'Complaints', icon: '📝' },
    { path: '/complaints/new', label: 'New Complaint', icon: '➕' },
    { path: '/work-orders', label: 'Work Orders', icon: '🔧' },
    { path: '/permits', label: 'Excavation Permits', icon: '🚧' },
    { path: '/map', label: 'Map View', icon: '🗺️' },
    { path: '/reports', label: 'Audit Reports', icon: '📋' },
    { path: '/analytics/recurring', label: 'Recurring Failures', icon: '🔄' },
  ],
  ROAD_INSPECTOR: [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/complaints', label: 'Complaints', icon: '📝' },
    { path: '/work-orders', label: 'Work Orders', icon: '🔧' },
    { path: '/map', label: 'Map View', icon: '🗺️' },
  ],
  CONTRACTOR: [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/work-orders', label: 'My Work Orders', icon: '🔧' },
    { path: '/contractors', label: 'My Profile', icon: '🏗️' },
  ],
  CITIZEN: [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/complaints', label: 'My Complaints', icon: '📝' },
    { path: '/complaints/new', label: 'New Complaint', icon: '➕' },
    { path: '/map', label: 'Map View', icon: '🗺️' },
  ],
};

export default function Sidebar({ user, roleConfig, logout }) {
  const location = useLocation();
  const items = NAV_ITEMS[user?.role || 'CITIZEN'] || NAV_ITEMS.CITIZEN;

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-slate-900 text-white transform -translate-x-full md:translate-x-0 z-50 flex flex-col">
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-2xl">🏛️</span>
          <span className="text-xl font-bold tracking-tight">NagarAudit</span>
        </div>
        <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider">Municipal AI</p>
        <div className="mt-4 flex items-center gap-2 px-2 py-1 bg-slate-800/50 rounded-lg">
          <span className={`w-2 h-2 rounded-full ${roleConfig.color}`} />
          <span className="text-xs font-medium">{roleConfig.label}</span>
        </div>
      </div>

      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {items.map((item) => {
          const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
          return (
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
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <button
          onClick={() => { logout(); window.location.reload(); }}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
        >
          <span>🚪</span>
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}