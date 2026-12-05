import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  AlertTriangle,
  ClipboardList,
  Clock,
  Construction,
  FileText,
  Map,
  RefreshCw,
  ScanSearch,
  Wrench,
} from 'lucide-react';
import apiClient from '../services/api';

const MOCK_STATS = {
  total_complaints: 1247,
  open_complaints: 342,
  overdue_complaints: 67,
  complaints_resolved_this_month: 189,
  active_work_orders: 45,
  ai_flagged_repairs: 12,
  active_conflicts: 8,
  warranties_expiring_30d: 15,
  recurring_failure_locations: 23,
  avg_resolution_days: 11.3,
  sla_compliance_rate: 0.78,
};

const MOCK_MAP_MARKERS = [
  { id: 'PMC-GR-2024-001', type: 'complaint', lat: 18.5134, lng: 73.8407, category: 'ROAD_POTHOLE', status: 'OPEN' },
  { id: 'PMC-GR-2024-002', type: 'complaint', lat: 18.5220, lng: 73.8420, category: 'DRAINAGE_BLOCKED', status: 'IN_PROGRESS' },
  { id: 'PMC-RW-2024-001', type: 'work_order', lat: 18.5190, lng: 73.8510, category: 'ROAD_RESURFACING', status: 'COMPLETED' },
  { id: 'PMC-GR-2024-003', type: 'complaint', lat: 18.4830, lng: 73.8300, category: 'ROAD_POTHOLE', status: 'FLAGGED' },
  { id: 'PMC-GR-2024-004', type: 'complaint', lat: 18.4700, lng: 73.8600, category: 'STREETLIGHT_BROKEN', status: 'ASSIGNED' },
];

const MOCK_DEPT_WORKLOAD = [
  { name: 'Roads', count: 142 },
  { name: 'Water Supply', count: 98 },
  { name: 'Drainage', count: 67 },
  { name: 'Electrical', count: 45 },
  { name: 'Solid Waste', count: 23 },
];

const MOCK_RECENT_ALERTS = [
  { type: 'CONFLICT', message: 'Karve Road excavation conflicts with active warranty', severity: 'HIGH' },
  { type: 'REPAIR', message: 'Pothole repair flagged: patch inconsistency', severity: 'MEDIUM' },
  { type: 'SLA', message: '12 complaints overdue SLA deadline', severity: 'HIGH' },
];

export default function Dashboard() {
  const [stats, setStats] = React.useState(MOCK_STATS);

  React.useEffect(() => {
    apiClient
      .get('/dashboard/stats')
      .then((res) => setStats(res.data))
      .catch(() => {});
  }, []);

  const statCards = [
    { label: 'Total Complaints', value: stats.total_complaints, Icon: FileText },
    { label: 'Open Complaints', value: stats.open_complaints, Icon: Clock },
    { label: 'Overdue SLA', value: stats.overdue_complaints, Icon: AlertTriangle },
    { label: 'AI Flagged Repairs', value: stats.ai_flagged_repairs, Icon: ScanSearch },
    { label: 'Active Work Orders', value: stats.active_work_orders, Icon: Wrench },
    { label: 'Active Conflicts', value: stats.active_conflicts, Icon: Construction },
  ];

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Municipal Dashboard</h1>
          <p className="text-sm text-slate-500">Pune Municipal Corporation — Infrastructure Intelligence</p>
        </div>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="btn-secondary flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4 text-slate-500" />
            <span>Refresh</span>
          </button>
          <NavLink to="/complaints/new" className="btn-primary">
            New Complaint
          </NavLink>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {statCards.map((s, i) => {
          const Icon = s.Icon;
          return (
            <div key={i} className="card p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-slate-500">{s.label}</span>
                <div className="w-7 h-7 rounded-lg bg-slate-100/80 border border-slate-200/60 text-slate-600 flex items-center justify-center">
                  <Icon className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="text-2xl font-semibold text-slate-900 tabular-nums">{s.value}</div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <h2 className="text-base font-semibold text-slate-900 mb-4">Complaint Map</h2>
            <div className="h-72 bg-slate-100 rounded-xl border border-slate-200 flex items-center justify-center">
              <div className="bg-white p-4 rounded-xl border border-slate-200 text-center">
                <p className="text-sm font-medium text-slate-800">Infrastructure Map Preview</p>
                <p className="text-xs text-slate-500 mt-1">{MOCK_MAP_MARKERS.length} infrastructure markers</p>
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="text-base font-semibold text-slate-900 mb-4">Recent AI Alerts</h2>
            <div className="space-y-2.5">
              {MOCK_RECENT_ALERTS.map((a, i) => (
                <div
                  key={i}
                  className={`p-3.5 rounded-xl border ${
                    a.severity === 'HIGH' ? 'bg-red-50/40 border-red-200/70' : 'bg-slate-50/70 border-slate-200'
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-semibold text-slate-800">{a.type}</span>
                    <span className="text-xs font-medium text-slate-600">{a.severity}</span>
                  </div>
                  <p className="text-sm text-slate-700">{a.message}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card">
            <h2 className="text-base font-semibold text-slate-900 mb-4">Department Workload</h2>
            <div className="space-y-3">
              {MOCK_DEPT_WORKLOAD.map((d, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">{d.name}</span>
                    <span className="text-slate-500 tabular-nums">{d.count}</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-600" style={{ width: `${Math.min(100, (d.count / 142) * 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h2 className="text-base font-semibold text-slate-900 mb-4">Quick Actions</h2>
            <div className="space-y-2">
              {[
                { to: '/complaints', label: 'View All Complaints', Icon: ClipboardList },
                { to: '/work-orders', label: 'Work Orders', Icon: Wrench },
                { to: '/permits', label: 'Excavation Permits', Icon: Construction },
                { to: '/map', label: 'Infrastructure Map', Icon: Map },
              ].map((item) => {
                const Icon = item.Icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl border border-slate-200/80 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    <Icon className="w-4 h-4 text-slate-500" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
