import React from 'react';
import { useStore } from '../store/useStore';

export default function TopBar({ user, logout }) {
  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 z-40 shrink-0">
      <div className="flex items-center gap-4">
        <button className="p-2 md:hidden text-slate-600 hover:bg-slate-100 rounded-lg" aria-label="Toggle menu">
          <span className="sr-only">Toggle navigation</span>
          <div className="flex flex-col gap-1.5 w-6">
            <div className="h-[2px] bg-current"></div>
            <div className="h-[2px] bg-current"></div>
            <div className="h-[2px] bg-current"></div>
          </div>
        </button>
        <h1 className="text-lg font-bold text-slate-800 hidden sm:block">NagarAudit AI</h1>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-50 text-green-700 text-xs font-medium border border-green-100">
          <span className="w-2 h-2 rounded-full bg-green-500" />
          <span>Online</span>
        </div>
        <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
          <span className="text-sm text-slate-600 hidden sm:block">{user?.name || 'User'}</span>
          <div className="w-9 h-9 rounded-full bg-indigo-600 flex items-center justify-center text-white text-sm font-bold shadow-md shadow-indigo-200">
            {user?.name?.charAt(0) || 'U'}
          </div>
        </div>
      </div>
    </header>
  );
}