import React from 'react';
import { useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { useStore } from '../store/useStore';
import { getTranslations } from '../utils/i18n';

function getPageTitle(pathname, t) {
  if (pathname === '/' || pathname === '/dashboard') return t.nav.dashboard;
  if (pathname === '/complaints/new') return t.nav.newComplaint;
  if (pathname.startsWith('/complaints')) return t.nav.complaints;
  if (pathname.startsWith('/work-orders')) return t.nav.workOrders;
  if (pathname.startsWith('/permits')) return t.nav.permits;
  if (pathname.startsWith('/contractors')) return t.nav.contractors;
  if (pathname.startsWith('/map')) return t.nav.map;
  if (pathname.startsWith('/metro')) return t.nav.metro;
  if (pathname.startsWith('/parking')) return t.nav.parking;
  if (pathname.startsWith('/reports')) return t.nav.reports;
  if (pathname.startsWith('/analytics/recurring')) return t.nav.recurring;
  if (pathname.startsWith('/settings')) return t.nav.settings;
  return t.appName;
}

export default function TopBar({ user, onToggleMenu }) {
  const location = useLocation();
  const language = useStore((state) => state.language);
  const setLanguage = useStore((state) => state.setLanguage);
  const t = getTranslations(language);
  const roleLabel = t.roles[user?.role] || user?.name || 'User';
  const pageTitle = getPageTitle(location.pathname, t);

  return (
    <header className="sticky top-0 h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200/90 flex items-center justify-between px-6 md:px-8 z-30 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleMenu}
          className="p-2 md:hidden text-slate-600 hover:bg-slate-100 rounded-lg"
          aria-label="Toggle navigation"
        >
          <Menu className="w-5 h-5" strokeWidth={1.75} />
        </button>
        <div className="hidden sm:flex items-center gap-2 min-w-0">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
            {t.appName}
          </span>
          <span className="text-slate-300">/</span>
          <span className="text-sm font-semibold text-slate-900 truncate">{pageTitle}</span>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <div
          className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100/80 p-0.5"
          role="group"
          aria-label="Language switcher"
        >
          <button
            type="button"
            onClick={() => setLanguage('en')}
            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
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
            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
              language === 'mr'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            मराठी
          </button>
        </div>

        <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-50 text-slate-600 text-xs font-medium border border-slate-200/80">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span>{t.online}</span>
        </div>

        <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
          <span className="text-sm font-medium text-slate-700 hidden sm:block">{roleLabel}</span>
          <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center text-white text-xs font-semibold">
            {roleLabel.charAt(0) || 'U'}
          </div>
        </div>
      </div>
    </header>
  );
}
