import React from 'react';
import { NavLink } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-50 px-4">
      <div className="text-center">
        <div className="text-6xl mb-6">&#128205;</div>
        <h1 className="text-4xl font-bold text-slate-900 mb-2">Page Not Found</h1>
        <p className="text-slate-500 mb-8">The page you are looking for does not exist.</p>
        <NavLink to="/" className="px-6 py-3 bg-indigo-700 text-white rounded-xl font-medium shadow-sm shadow-indigo-200/50 hover:bg-indigo-800 transition-all">
          Back to Dashboard
        </NavLink>
      </div>
    </div>
  );
}