import React from 'react';
import { useStore } from '../store/useStore';
import apiClient from '../services/api';
import { NavLink } from 'react-router-dom';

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
  { name: 'Roads', count: 142, color: 'bg-blue-100 text-blue-700' },
  { name: 'Water Supply', count: 98, color: 'bg-cyan-100 text-cyan-700' },
  { name: 'Drainage', count: 67, color: 'bg-green-100 text-green-700' },
  { name: 'Electrical', count: 45, color: 'bg-amber-100 text-amber-700' },
  { name: 'Solid Waste', count: 23, color: 'bg-purple-100 text-purple-700' },
];

const MOCK_RECENT_ALERTS = [
  { type: 'CONFLICT', message: 'Karve Road excavation conflicts with active warranty', severity: 'HIGH' },
  { type: 'REPAIR', message: 'Pothole repair flagged: patch inconsistency', severity: 'MEDIUM' },
  { type: 'SLA', message: '12 complaints overdue SLA deadline', severity: 'HIGH' },
];

export default function Dashboard() {
  const [stats, setStats] = React.useState(MOCK_STATS);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await apiClient.get('/dashboard/stats');
        setStats(res.data);
      } catch (err) {
        // Use mock data
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const statCards = [
    { label: 'Total Complaints', value: stats.total_complaints, icon: '📝', color: 'text-primary' },
    { label: 'Open Complaints', value: stats.open_complaints, icon: '⏳', color: 'text-yellow-600' },
    { label: 'Overdue SLA', value: stats.overdue_complaints, icon: '⚠️', color: 'text-red-600' },
    { label: 'AI Flagged Repairs', value: stats.ai_flagged_repairs, icon: '🔍', color: 'text-blue-600' },
    { label: 'Active Work Orders', value: stats.active_work_orders, icon: '🔧', color: 'text-primary' },
    { label: 'Active Conflicts', value: stats.active_conflicts, icon: '🚧', color: 'text-red-600' },
  ];

  return (
    React.createElement('div', { className: 'min-h-screen bg-gray-50 md:pl-64 pt-20 p-6' },
      React.createElement('div', { className: 'flex items-center justify-between mb-8' },
        React.createElement('div', null,
          React.createElement('h1', { className: 'text-3xl font-bold text-gray-800' }, 'Municipal Dashboard'),
          React.createElement('p', { className: 'text-gray-500' }, 'Pune Municipal Corporation — Infrastructure Intelligence')
        ),
        React.createElement('div', { className: 'flex gap-3' },
          React.createElement('button', {
            onClick: () => window.location.reload(),
            className: 'px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-blue-800 transition-colors flex items-center gap-2',
          },
            React.createElement('span', { className: 'text-xl' }, '🔄'),
            React.createElement('span', null, 'Refresh')
          ),
          React.createElement(NavLink, { to: '/complaints/new', className: 'px-6 py-3 bg-white border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors' },
            'New Complaint'
          )
        )
      ),
      React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-8' },
        statCards.map((s, i) =>
          React.createElement('div', { key: i, className: 'bg-white rounded-2xl border border-gray-200 p-6 shadow-sm' },
            React.createElement('div', { className: 'flex items-center justify-between mb-4' },
              React.createElement('span', { className: 'text-2xl' }, s.icon),
              React.createElement('span', { className: `text-xs font-bold uppercase ${s.color}` }, s.label)
            ),
            React.createElement('div', { className: 'text-4xl font-bold text-gray-900' }, s.value)
          )
        )
      ),
      React.createElement('div', { className: 'grid grid-cols-1 lg:grid-cols-3 gap-8' },
        React.createElement('div', { className: 'lg:col-span-2 space-y-6' },
          React.createElement('div', { className: 'bg-white rounded-2xl border border-gray-200 p-6 shadow-sm' },
            React.createElement('h2', { className: 'text-lg font-bold text-gray-800 mb-4' }, 'Complaint Map'),
            React.createElement('div', { className: 'h-96 bg-gray-100 rounded-xl border border-gray-200 flex items-center justify-center relative overflow-hidden' },
              React.createElement('div', { className: 'absolute inset-0 bg-blue-500/10' }),
              React.createElement('div', { className: 'relative z-10' },
                MOCK_MAP_MARKERS.map((m, i) =>
                  React.createElement('div', { key: i, className: `absolute p-2 rounded-full border-2 border-white shadow-md cursor-pointer hover:scale-110 transition-transform`, style: { left: '40%', top: '40%' } },
                    React.createElement('div', { className: 'w-8 h-8 rounded-full bg-red-500 border-2 border-white flex items-center justify-center text-white text-xs font-bold' }, '!')
                  )
                ),
                React.createElement('div', { className: 'bg-white p-4 rounded-lg shadow-sm border border-gray-200' },
                  React.createElement('p', { className: 'text-sm font-medium text-gray-800' }, 'Google Map with color-coded markers'),
                  React.createElement('p', { className: 'text-xs text-gray-500 mt-1' }, `${MOCK_MAP_MARKERS.length} infrastructure markers displayed`)
                )
              )
            )
          ),
          React.createElement('div', { className: 'bg-white rounded-2xl border border-gray-200 p-6 shadow-sm' },
            React.createElement('h2', { className: 'text-lg font-bold text-gray-800 mb-4' }, 'Recent AI Alerts'),
            React.createElement('div', { className: 'space-y-3' },
              MOCK_RECENT_ALERTS.map((a, i) =>
                React.createElement('div', { key: i, className: `p-4 rounded-lg border-l-4 ${a.severity === 'HIGH' ? 'bg-red-50 border-red-500' : 'bg-amber-50 border-amber-500'}` },
                  React.createElement('div', { className: 'flex justify-between items-start mb-2' },
                    React.createElement('span', { className: 'text-xs font-bold uppercase' }, a.type),
                    React.createElement('span', { className: `text-xs font-bold ${a.severity === 'HIGH' ? 'text-red-600' : 'text-amber-600'}` }, a.severity)
                  ),
                  React.createElement('p', { className: 'text-sm text-gray-700' }, a.message)
                )
              )
            )
          )
        ),
        React.createElement('div', { className: 'space-y-6' },
          React.createElement('div', { className: 'bg-white rounded-2xl border border-gray-200 p-6 shadow-sm' },
            React.createElement('h2', { className: 'text-lg font-bold text-gray-800 mb-4' }, 'Department Workload'),
            React.createElement('div', { className: 'space-y-3' },
              MOCK_DEPT_WORKLOAD.map((d, i) =>
                React.createElement('div', { key: i, className: 'flex items-center justify-between' },
                  React.createElement('div', { className: 'flex items-center gap-3' },
                    React.createElement('span', { className: `px-3 py-1 rounded-full text-xs font-bold ${d.color}` }, d.name),
                    React.createElement('span', { className: 'text-sm text-gray-900 font-medium' }, d.count)
                  ),
                  React.createElement('div', { className: 'w-full h-2 bg-gray-200 rounded-full overflow-hidden' },
                    React.createElement('div', { className: 'h-full bg-primary', style: { width: `${Math.min(100, (d.count / 142) * 100)}%` } })
                  )
                )
              )
            )
          ),
          React.createElement('div', { className: 'bg-white rounded-2xl border border-gray-200 p-6 shadow-sm' },
            React.createElement('h2', { className: 'text-lg font-bold text-gray-800 mb-4' }, 'Quick Actions'),
            React.createElement('div', { className: 'grid grid-cols-1 gap-3' },
              React.createElement(NavLink, { to: '/complaints', className: 'px-4 py-3 bg-white border border-gray-200 rounded-lg text-gray-700 font-medium hover:bg-blue-50 hover:text-primary border-primary transition-colors' },
                React.createElement('div', { className: 'flex items-center gap-3' },
                  React.createElement('span', { className: 'text-xl' }, '📋'),
                  React.createElement('span', null, 'View All Complaints')
                )
              ),
              React.createElement(NavLink, { to: '/work-orders', className: 'px-4 py-3 bg-white border border-gray-200 rounded-lg text-gray-700 font-medium hover:bg-blue-50 hover:text-primary border-primary transition-colors' },
                React.createElement('div', { className: 'flex items-center gap-3' },
                  React.createElement('span', { className: 'text-xl' }, '🔧'),
                  React.createElement('span', null, 'Work Orders')
                )
              ),
              React.createElement(NavLink, { to: '/permits', className: 'px-4 py-3 bg-white border border-gray-200 rounded-lg text-gray-700 font-medium hover:bg-blue-50 hover:text-primary border-primary transition-colors' },
                React.createElement('div', { className: 'flex items-center gap-3' },
                  React.createElement('span', { className: 'text-xl' }, '🚧'),
                  React.createElement('span', null, 'Excavation Permits')
                )
              ),
              React.createElement(NavLink, { to: '/map', className: 'px-4 py-3 bg-white border border-gray-200 rounded-lg text-gray-700 font-medium hover:bg-blue-50 hover:text-primary border-primary transition-colors' },
                React.createElement('div', { className: 'flex items-center gap-3' },
                  React.createElement('span', { className: 'text-xl' }, '🗺️'),
                  React.createElement('span', null, 'Infrastructure Map')
                )
              )
            )
          )
        )
      )
    )
  );
}