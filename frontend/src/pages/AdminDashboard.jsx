import React from 'react';
import { NavLink } from 'react-router-dom';
import { useI18n } from '../utils/i18n';
import { metroParkingApi } from '../services/metroParkingApi';

const STAT_CARDS = [
  { title: 'Total Complaints', value: '12,847', delta: '+12%', deltaColor: 'text-amber-600', iconColor: 'bg-slate-100' },
  { title: 'Open Complaints', value: '2,341', delta: '-8%', deltaColor: 'text-amber-600', iconColor: 'bg-amber-100' },
  { title: 'Active Conflicts', value: '47', delta: '+3', deltaColor: 'text-red-600', iconColor: 'bg-red-50' },
  { title: 'AI Flagged Repairs', value: '156', delta: '+24%', deltaColor: 'text-blue-600', iconColor: 'bg-blue-50' },
  { title: 'Warranty Expiring', value: '89', delta: '+15%', deltaColor: 'text-indigo-600', iconColor: 'bg-indigo-50' },
  { title: 'Avg Resolution', value: '11.4 days', delta: '-2.1', deltaColor: 'text-emerald-600', iconColor: 'bg-emerald-50' },
];

const DEPT_WORKLOAD = [
  { name: 'Road Department', count: 3420, pct: 45 },
  { name: 'Water Supply', count: 2100, pct: 28 },
  { name: 'Drainage', count: 1250, pct: 16 },
  { name: 'Electrical', count: 680, pct: 9 },
  { name: 'Solid Waste', count: 397, pct: 5 },
];

const RECENT_ALERTS = [
  { type: 'CONFLICT', title: 'Karve Road excavation conflict', subtitle: 'Water dept permit conflicts with active warranty', severity: 'HIGH', time: '2 min ago' },
  { type: 'REPAIR', title: 'Pothole repair flagged', subtitle: 'Patch inconsistency detected on FC Road', severity: 'MEDIUM', time: '15 min ago' },
  { type: 'SLA', title: 'SLA breach risk', subtitle: '12 complaints approaching deadline', severity: 'HIGH', time: '1 hour ago' },
  { type: 'WARRANTY', title: 'Warranty expiring', subtitle: '5 roads in Kothrud ward expire this week', severity: 'MEDIUM', time: '3 hours ago' },
];

const TOP_CONTRACTORS = [
  { name: 'Sahyadri Infrastructure', score: 72.5, works: 23, repeatRate: '21%', delay: '8.2 days', flag: 'High' },
  { name: 'Deccan Constructions', score: 84.2, works: 18, repeatRate: '8%', delay: '3.1 days', flag: 'Low' },
  { name: 'Pune Builders Ltd.', score: 79.1, works: 15, repeatRate: '12%', delay: '5.4 days', flag: 'Medium' },
  { name: 'Royal Infra', score: 61.3, works: 12, repeatRate: '32%', delay: '12.5 days', flag: 'High' },
];

export default function AdminDashboard() {
  const { language, tr } = useI18n();
  const [metroOverview, setMetroOverview] = React.useState(null);

  React.useEffect(() => {
    metroParkingApi.getDashboardOverview().then(setMetroOverview).catch(() => {});
  }, []);
  return (
    <div className="p-6 md:p-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{tr('Executive Dashboard')}</h1>
          <p className="text-slate-500 mt-1">{tr('Pune Municipal Corporation — City-wide Infrastructure Intelligence')}</p>
        </div>
        <div className="flex gap-3">
          <button type="button" onClick={() => window.location.reload()} className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 flex items-center gap-2">
            <span className="text-sm">&#8635;</span>
            <span>{tr('Refresh Data')}</span>
          </button>
          <NavLink to="/reports" className="px-5 py-2 bg-indigo-700 text-white rounded-xl text-sm font-medium shadow-sm shadow-indigo-200/50 hover:bg-indigo-800 transition-all flex items-center gap-2">
            <span className="text-sm">&#128218;</span>
            <span>{tr('Generate Report')}</span>
          </NavLink>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {STAT_CARDS.map((card, i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-3 group hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between gap-2">
              <span className={`text-[11px] font-bold uppercase tracking-wide leading-snug ${card.deltaColor}`}>{tr(card.title)}</span>
              <div className={`w-8 h-8 rounded-lg ${card.iconColor} flex items-center justify-center text-xs font-bold shrink-0 group-hover:scale-105 transition-transform`}>
                {card.title.charAt(0)}
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900 leading-none">{card.value}</div>
              <div className={`mt-2 text-xs ${card.delta.startsWith('+') ? 'text-red-600' : 'text-emerald-600'} font-semibold`}>
                {card.delta}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <span className="text-sm font-semibold text-slate-900">{tr('Recent AI Alerts')}</span>
            </h2>
            <div className="space-y-3">
              {RECENT_ALERTS.map((alert, i) => (
                <div key={i} className={`p-3 rounded-xl border-l-3 flex gap-3 ${
                  alert.severity === 'HIGH' ? 'bg-red-50 border-red-200' : 'bg-amber-50 border-amber-200'
                }`}>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    alert.severity === 'HIGH' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'
                  }`}>
                    <span className="text-xs">{alert.type.charAt(0)}</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-bold text-slate-900">{alert.title}</h3>
                    <p className="text-xs text-slate-500">{alert.subtitle}</p>
                    <span className="text-[10px] font-bold uppercase text-slate-400 mt-1 block">{alert.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4">{tr('Quick Actions')}</h2>
            <div className="space-y-2">
              {[
                { label: 'Review Flagged Repairs', to: '/work-orders' },
                { label: 'Approve Excavation Permits', to: '/permits' },
                { label: 'Contractor Performance', to: '/contractors' },
              ].map((action, i) => (
                <NavLink key={i} to={action.to} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
                  <span className="text-sm text-slate-700">{tr(action.label)}</span>
                  <span className="text-xs font-bold text-indigo-600">&#8594;</span>
                </NavLink>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-slate-900">{tr('Department Workload')}</h2>
              <span className="text-xs text-slate-400">{tr('Complaints by department')}</span>
            </div>
            <div className="space-y-3">
              {DEPT_WORKLOAD.map((dept, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white border border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center text-xs font-bold text-indigo-700">
                      {dept.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{dept.name}</h3>
                      <span className="text-xs text-slate-500">{dept.count} active complaints</span>
                    </div>
                  </div>
                  <div className="w-full max-w-xs mx-auto h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-700 rounded-full" style={{ width: `${dept.pct}%` }} />
                  </div>
                  <span className="text-sm font-bold text-slate-900">{dept.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4">{tr('Contractor Performance')}</h2>
            <div className="space-y-3">
              {TOP_CONTRACTORS.map((c, i) => (
                <div key={i} className="p-3 rounded-xl border border-slate-100 bg-white">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-bold text-slate-900">{c.name}</h3>
                    <span className={`text-xs font-bold ${c.flag === 'High' ? 'text-red-600' : c.flag === 'Medium' ? 'text-amber-600' : 'text-emerald-600'}`}>
                      {tr(`${c.flag} Risk`)}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-slate-500 block">{tr('Score')}</span>
                      <span className="font-bold text-slate-900">{c.score}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">{tr('Works')}</span>
                      <span className="font-bold text-slate-900">{c.works}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">{tr('Repeat Rate')}</span>
                      <span className="font-bold text-slate-900">{c.repeatRate}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">{tr('Avg Delay')}</span>
                      <span className="font-bold text-slate-900">{c.delay}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Metro & Smart Parking Intelligence Section */}
      {metroOverview && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-slate-900">
                  🚇 {language === 'mr' ? 'पुणे मेट्रो आणि स्मार्ट पार्किंग निरीक्षण' : 'Pune Metro & Smart Parking Intelligence'}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                  {tr('Synthetic Demo Data')} + Live
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {metroOverview.summary?.total_stations || 0} stations &bull; {metroOverview.summary?.total_parking_bays || 0} parking bays &bull; {metroOverview.summary?.recurring_cluster_count || 0} recurring cluster(s)
              </p>
            </div>
            <div className="flex gap-2">
              <NavLink to="/metro" className="px-3.5 py-2 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-bold border border-indigo-200 hover:bg-indigo-100">
                {tr('Pune Metro Infrastructure Passport')} &#8594;
              </NavLink>
              <NavLink to="/parking" className="px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200 hover:bg-emerald-100">
                {tr('Smart Parking Intelligence')} &#8594;
              </NavLink>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recurring Parking Problem Clusters */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                {tr('Recurring Parking Clusters')}
              </h3>
              {(metroOverview.recurring_clusters || []).slice(0, 3).map((c) => (
                <div key={c.cluster_key} className="p-3.5 rounded-xl border border-red-200 bg-red-50/40 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">
                      {language === 'mr' ? c.station_name_mr : c.station_name}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-600 text-white">
                      {c.report_count} reports
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">{c.issue_category.replace(/_/g, ' ')} &bull; {c.sample_address}</p>
                  {(c.linked_audit_report_ids || []).map((rid) => (
                    <NavLink key={rid} to={`/reports/${rid}`} className="inline-block text-xs font-semibold text-indigo-700 hover:underline">
                      Audit {rid} &#8594;
                    </NavLink>
                  ))}
                </div>
              ))}
            </div>

            {/* Station-Wise Issue Trends */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Station-Wise Issue Trends
              </h3>
              <div className="space-y-2">
                {(metroOverview.station_trends || []).slice(0, 5).map((st) => (
                  <div key={st.station_id} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs">
                    <span className="font-semibold text-slate-800">{language === 'mr' ? st.name_mr : st.name}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-red-600 font-bold">{st.open} open</span>
                      <span className="text-amber-600 font-bold">{st.obstruction_reports} obs</span>
                      <span className="text-emerald-600 font-bold">{st.resolved} done</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Verification Status & Repair History */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Verification &amp; Repair History
              </h3>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-100">
                  <div className="text-lg font-bold text-amber-800">
                    {metroOverview.summary?.verification_status?.PENDING_HUMAN_REVIEW || 0}
                  </div>
                  <div className="text-[10px] font-semibold text-amber-700">Pending Review</div>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-100">
                  <div className="text-lg font-bold text-emerald-800">
                    {metroOverview.summary?.verification_status?.CONFIRMED_BY_OFFICER || 0}
                  </div>
                  <div className="text-[10px] font-semibold text-emerald-700">Confirmed</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-lg font-bold text-slate-800">
                    {metroOverview.summary?.parking_availability?.AVAILABLE || 0}
                  </div>
                  <div className="text-[10px] font-semibold text-slate-600">Bays Open</div>
                </div>
              </div>
              <div className="space-y-2">
                {(metroOverview.repair_history || []).map((w) => (
                  <NavLink
                    key={w.work_id}
                    to={`/work-orders/${w.work_id}/review`}
                    className="block p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-indigo-700">{w.work_id}</span>
                      <span className="font-semibold text-emerald-700">{w.status}</span>
                    </div>
                    <p className="text-slate-600 mt-0.5">{w.road_name} &bull; {w.contractor_name}</p>
                  </NavLink>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}