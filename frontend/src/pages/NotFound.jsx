import React from 'react';
import { NavLink } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { useI18n } from '../utils/i18n';

export default function NotFound() {
  const { tr } = useI18n();
  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-50 px-4">
      <div className="text-center max-w-md">
        <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center mx-auto mb-5 text-slate-500">
          <MapPin className="w-6 h-6" strokeWidth={1.75} />
        </div>
        <h1 className="text-2xl font-semibold text-slate-900 mb-2">{tr('Page Not Found')}</h1>
        <p className="text-sm text-slate-500 mb-6">{tr('The page you are looking for does not exist.')}</p>
        <NavLink to="/" className="btn-primary inline-block">
          {tr('Back to Dashboard')}
        </NavLink>
      </div>
    </div>
  );
}
