import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  ClipboardList,
  Clock,
  Construction,
  Droplets,
  FileCheck2,
  FileText,
  FolderOpen,
  Lightbulb,
  RefreshCw,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  ParkingSquare,
  TrainFront,
  Trash2,
  Waves,
} from 'lucide-react';
import { useI18n } from '../utils/i18n';
import { metroParkingApi } from '../services/metroParkingApi';

const STAT_CARDS = [
  { title: 'Total Complaints', value: '12,847', delta: '+12%', positiveGood: false, Icon: FileText },
  { title: 'Open Complaints', value: '2,341', delta: '-8%', positiveGood: true, Icon: FolderOpen },
  { title: 'Active Conflicts', value: '47', delta: '+3', positiveGood: false, Icon: Construction },
  { title: 'AI Flagged Repairs', value: '156', delta: '+24%', positiveGood: false, Icon: ScanSearch },
  { title: 'Warranty Expiring', value: '89', delta: '+15%', positiveGood: false, Icon: ShieldAlert },
  { title: 'Avg Resolution', value: '11.4 days', delta: '-2.1', positiveGood: true, Icon: Clock },
];

const DEPT_WORKLOAD = [
  { name: 'Road Department', count: 3420, pct: 45, Icon: Construction },
  { name: 'Water Supply', count: 2100, pct: 28, Icon: Droplets },
  { name: 'Drainage', count: 1250, pct: 16, Icon: Waves },
  { name: 'Electrical', count: 680, pct: 9, Icon: Lightbulb },
  { name: 'Solid Waste', count: 397, pct: 5, Icon: Trash2 },
];

const RECENT_ALERTS = [
  { type: 'CONFLICT', title: 'Karve Road excavation conflict', subtitle: 'Water dept permit conflicts with active warranty', severity: 'HIGH', time: '2 min ago', Icon: Construction },
  { type: 'REPAIR', title: 'Pothole repair flagged', subtitle: 'Patch inconsistency detected on FC Road', severity: 'MEDIUM', time: '15 min ago', Icon: ScanSearch },
  { type: 'SLA', title: 'SLA breach risk', subtitle: '12 complaints approaching deadline', severity: 'HIGH', time: '1 hour ago', Icon: AlertTriangle },
  { type: 'WARRANTY', title: 'Warranty expiring', subtitle: '5 roads in Kothrud ward expire this week', severity: 'MEDIUM', time: '3 hours ago', Icon: ShieldAlert },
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
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">{tr('Executive Dashboard')}</h1>
          <p className="text-sm text-slate-500 mt-1">{tr('Pune Municipal Corporation — City-wide Infrastructure Intelligence')}</p>
        </div>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="btn-secondary flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4 text-slate-500" strokeWidth={1.75} />
            <span>{tr('Refresh Data')}</span>
          </button>
          <NavLink to="/reports" className="btn-primary flex items-center gap-2">
            <ClipboardList className="w-4 h-4" strokeWidth={1.75} />
            <span>{tr('Generate Report')}</span>
          </NavLink>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {STAT_CARDS.map((card, i) => {
          const Icon = card.Icon;
          const isDown = card.delta.startsWith('-');
          const trendTone = (card.positiveGood ? isDown : !isDown)
            ? 'text-emerald-700'
            : 'text-slate-600';
          return (
            <div
              key={i}
              className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 leading-snug">
                  {tr(card.title)}
                </span>
                <div className="w-7 h-7 rounded-lg bg-slate-100/80 border border-slate-200/60 text-slate-600 flex items-center justify-center shrink-0">
                  <Icon className="w-3.5 h-3.5" strokeWidth={1.75} />
                </div>
              </div>
              <div>
                <div className="text-2xl font-semibold text-slate-900 leading-none tabular-nums">
                  {card.value}
                </div>
                <div className={`mt-2 text-xs font-medium tabular-nums ${isDown ? 'text-emerald-700' : trendTone}`}>
                  {card.delta}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <div className="card p-5">
            <h2 className="text-base font-semibold text-slate-900 mb-4">{tr('Recent AI Alerts')}</h2>
            <div className="space-y-2.5">
              {RECENT_ALERTS.map((alert, i) => {
                const Icon = alert.Icon;
                return (
                  <div
                    key={i}
                    className={`p-3 rounded-xl border flex gap-3 ${
                      alert.severity === 'HIGH'
                        ? 'bg-red-50/40 border-red-200/70'
                        : 'bg-slate-50/70 border-slate-200/80'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                        alert.severity === 'HIGH'
                          ? 'bg-white border-red-200 text-red-600'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      <Icon className="w-4 h-4" strokeWidth={1.75} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-medium text-slate-900">{alert.title}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">{alert.subtitle}</p>
                      <span className="text-[11px] text-slate-400 mt-1 block">{alert.time}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card p-5">
            <h2 className="text-base font-semibold text-slate-900 mb-3">{tr('Quick Actions')}</h2>
            <div className="space-y-2">
              {[
                { label: 'Review Flagged Repairs', to: '/work-orders' },
                { label: 'Approve Excavation Permits', to: '/permits' },
                { label: 'Contractor Performance', to: '/contractors' },
              ].map((action, i) => (
                <NavLink
                  key={i}
                  to={action.to}
                  className="flex items-center justify-between p-3 rounded-xl border border-slate-200/80 bg-slate-50/60 hover:bg-slate-100/80 transition-colors"
                >
                  <span className="text-sm font-medium text-slate-700">{tr(action.label)}</span>
                  <ArrowRight className="w-4 h-4 text-slate-400" strokeWidth={1.75} />
                </NavLink>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-semibold text-slate-900">{tr('Department Workload')}</h2>
              <span className="text-xs text-slate-400">{tr('Complaints by department')}</span>
            </div>
            <div className="space-y-3">
              {DEPT_WORKLOAD.map((dept, i) => {
                const Icon = dept.Icon;
                return (
                  <div
                    key={i}
                    className="flex items-center gap-4 p-3 rounded-xl bg-white border border-slate-200/80"
                  >
                    <div className="flex items-center gap-3 w-52 shrink-0">
                      <div className="w-8 h-8 rounded-lg bg-slate-100/80 border border-slate-200/70 flex items-center justify-center text-slate-600">
                        <Icon className="w-4 h-4" strokeWidth={1.75} />
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-slate-900">{dept.name}</h3>
                        <span className="text-xs text-slate-500 tabular-nums">{dept.count} active</span>
                      </div>
                    </div>
                    <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${dept.pct}%` }} />
                    </div>
                    <span className="text-xs font-semibold text-slate-700 w-10 text-right tabular-nums">
                      {dept.pct}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-slate-500" strokeWidth={1.75} />
                <span>{tr('Contractor Performance')}</span>
              </h2>
              <NavLink to="/contractors" className="text-xs font-medium text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1">
                <span>{tr('View All')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </NavLink>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {TOP_CONTRACTORS.map((c, i) => (
                <div key={i} className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/40">
                  <div className="flex items-center justify-between mb-2.5">
                    <h3 className="text-sm font-semibold text-slate-900">{c.name}</h3>
                    <span
                      className={`badge ${
                        c.flag === 'High'
                          ? 'border-red-200 bg-red-50 text-red-700'
                          : c.flag === 'Medium'
                          ? 'border-amber-200 bg-amber-50 text-amber-700'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {tr(`${c.flag} Risk`)}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-xs">
                    <div>
                      <span className="text-slate-500 block">{tr('Score')}</span>
                      <span className="font-semibold text-slate-900 tabular-nums">{c.score}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">{tr('Works')}</span>
                      <span className="font-semibold text-slate-900 tabular-nums">{c.works}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">{tr('Repeat Rate')}</span>
                      <span className="font-semibold text-slate-900 tabular-nums">{c.repeatRate}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">{tr('Avg Delay')}</span>
                      <span className="font-semibold text-slate-900 tabular-nums">{c.delay}</span>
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
        <div className="card space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <TrainFront className="w-5 h-5 text-slate-700" strokeWidth={1.75} />
                <h2 className="text-lg font-semibold text-slate-900">
                  {language === 'mr' ? 'पुणे मेट्रो आणि स्मार्ट पार्किंग निरीक्षण' : 'Pune Metro & Smart Parking Intelligence'}
                </h2>
                <span className="badge border-slate-200 bg-slate-50 text-slate-600">
                  {tr('Synthetic Demo Data')} + Live
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {metroOverview.summary?.total_stations || 0} stations &bull; {metroOverview.summary?.total_parking_bays || 0} parking bays &bull; {metroOverview.summary?.recurring_cluster_count || 0} recurring cluster(s)
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <NavLink
                to="/metro"
                className="btn-secondary inline-flex items-center gap-1.5 text-xs py-2 px-3"
              >
                <TrainFront className="w-3.5 h-3.5 text-slate-600" />
                <span>{tr('Pune Metro Infrastructure Passport')}</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </NavLink>
              <NavLink
                to="/parking"
                className="btn-secondary inline-flex items-center gap-1.5 text-xs py-2 px-3"
              >
                <ParkingSquare className="w-3.5 h-3.5 text-slate-600" />
                <span>{tr('Smart Parking Intelligence')}</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </NavLink>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="space-y-3">
              <h3 className="label">{tr('Recurring Parking Clusters')}</h3>
              {(metroOverview.recurring_clusters || []).slice(0, 3).map((c) => (
                <div key={c.cluster_key} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900">
                      {language === 'mr' ? c.station_name_mr : c.station_name}
                    </span>
                    <span className="badge border-red-200 bg-red-50 text-red-700 text-[11px]">
                      {c.report_count} reports
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">{c.issue_category.replace(/_/g, ' ')} &bull; {c.sample_address}</p>
                  {(c.linked_audit_report_ids || []).map((rid) => (
                    <NavLink
                      key={rid}
                      to={`/reports/${rid}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
                    >
                      <span>Audit {rid}</span>
                      <ArrowRight className="w-3 h-3" />
                    </NavLink>
                  ))}
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <h3 className="label">Station-Wise Issue Trends</h3>
              <div className="space-y-2">
                {(metroOverview.station_trends || []).slice(0, 5).map((st) => (
                  <div key={st.station_id} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50/80 border border-slate-200/70 text-xs">
                    <span className="font-medium text-slate-800">{language === 'mr' ? st.name_mr : st.name}</span>
                    <div className="flex items-center gap-3 tabular-nums">
                      <span className="text-red-700 font-medium">{st.open} open</span>
                      <span className="text-amber-700 font-medium">{st.obstruction_reports} obs</span>
                      <span className="text-emerald-700 font-medium">{st.resolved} done</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="label">Verification &amp; Repair History</h3>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="text-lg font-semibold text-slate-900 tabular-nums">
                    {metroOverview.summary?.verification_status?.PENDING_HUMAN_REVIEW || 0}
                  </div>
                  <div className="text-[11px] font-medium text-slate-500">Pending Review</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="text-lg font-semibold text-slate-900 tabular-nums">
                    {metroOverview.summary?.verification_status?.CONFIRMED_BY_OFFICER || 0}
                  </div>
                  <div className="text-[11px] font-medium text-slate-500">Confirmed</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="text-lg font-semibold text-slate-900 tabular-nums">
                    {metroOverview.summary?.parking_availability?.AVAILABLE || 0}
                  </div>
                  <div className="text-[11px] font-medium text-slate-500">Bays Open</div>
                </div>
              </div>
              <div className="space-y-2">
                {(metroOverview.repair_history || []).map((w) => (
                  <NavLink
                    key={w.work_id}
                    to={`/work-orders/${w.work_id}/review`}
                    className="block p-2.5 rounded-lg border border-slate-200/80 hover:bg-slate-50 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-semibold text-indigo-600 inline-flex items-center gap-1">
                        <FileCheck2 className="w-3.5 h-3.5" />
                        {w.work_id}
                      </span>
                      <span className="font-medium text-emerald-700 inline-flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        {w.status}
                      </span>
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
