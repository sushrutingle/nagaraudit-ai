import React from 'react';

export default function KPIRow() {
  const stats = [
    { label: 'Total Complaints', value: '1,247', icon: '📝', color: 'text-primary' },
    { label: 'Open Complaints', value: '342', icon: '⏳', color: 'text-warning' },
    { label: 'Overdue SLA', value: '67', icon: '⚠️', color: 'text-danger' },
    { label: 'AI Flagged Repairs', value: '12', icon: '🔍', color: 'text-secondary' },
    { label: 'Active Work Orders', value: '45', icon: '🔧', color: 'text-primary' },
    { label: 'Active Conflicts', value: '8', icon: '🚧', color: 'text-danger' },
  ];

  return (
    React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6' },
      stats.map((stat, i) =>
        React.createElement('div', { key: i, className: 'bg-white rounded-xl border border-gray-200 p-5 shadow-sm' },
          React.createElement('div', { className: 'flex items-center justify-between mb-2' },
            React.createElement('span', { className: 'text-sm text-gray-500' }, stat.label),
            React.createElement('span', { className: 'text-2xl', 'aria-label': stat.label }, stat.icon)
          ),
          React.createElement('div', { className: 'flex items-baseline gap-1' },
            React.createElement('span', { className: 'text-3xl font-bold text-gray-900' }, stat.value),
            React.createElement('span', { className: stat.color + ' text-sm font-medium' }, '')
          )
        )
      )
    )
  );
}