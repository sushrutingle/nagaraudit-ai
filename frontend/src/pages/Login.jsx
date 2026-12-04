import React from 'react';
import { useNavigate } from 'react-router-dom';

const ROLES = [
  { label: 'Municipal Administrator', role: 'ADMIN' },
  { label: 'Department Officer', role: 'DEPARTMENT_OFFICER' },
  { label: 'Road Inspector', role: 'ROAD_INSPECTOR' },
  { label: 'Contractor', role: 'CONTRACTOR' },
  { label: 'Citizen', role: 'CITIZEN' },
];

export default function Login({ onLogin }) {
  const navigate = useNavigate();
  const [loading, setLoading] = React.useState(false);

  const handleLogin = async (role) => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    setLoading(false);
    onLogin(role);
    navigate('/');
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-50 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <div className="w-12 h-12 bg-indigo-700 rounded-xl flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">A</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">NagarAudit</h1>
          <p className="text-slate-500 mt-1">Municipal Infrastructure Intelligence</p>
        </div>

        <div className="space-y-3">
          {ROLES.map((r) => (
            <button
              key={r.role}
              onClick={() => handleLogin(r.role)}
              disabled={loading}
              className="w-full flex items-center justify-between gap-3 px-6 py-3.5 rounded-xl font-medium text-sm transition-all duration-200 border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            >
              <span>{r.label}</span>
              {loading ? (
                <span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : null}
            </button>
          ))}
        </div>

        <p className="mt-10 text-xs text-slate-400 text-center">
          Demo Mode &mdash; No credentials required
        </p>
      </div>
    </div>
  );
}