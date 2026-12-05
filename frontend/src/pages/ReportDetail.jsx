import React from 'react';
import { useParams, NavLink } from 'react-router-dom';
import { AlertTriangle, ArrowLeft } from 'lucide-react';
import { useStore } from '../store/useStore';
import { getTranslations } from '../utils/i18n';

export default function ReportDetail() {
  const { id } = useParams();
  const reports = useStore((state) => state.reports);
  const globalLang = useStore((state) => state.language);
  const [viewMode, setViewMode] = React.useState(globalLang === 'mr' ? 'mr' : 'both');

  React.useEffect(() => {
    setViewMode(globalLang === 'mr' ? 'mr' : 'both');
  }, [globalLang]);

  const report = reports.find((r) => r.id === id) || reports[0];
  const uiLang = viewMode === 'mr' ? 'mr' : viewMode === 'en' ? 'en' : globalLang;
  const t = getTranslations(uiLang).reports;

  const renderFindingText = (f) => {
    if (viewMode === 'mr') return f.finding_mr || f.finding;
    if (viewMode === 'en') return f.finding_en || f.finding;
    return (
      <div className="space-y-1">
        <p className="text-sm font-medium text-slate-900">{f.finding_en || f.finding}</p>
        {f.finding_mr && <p className="text-sm text-indigo-800">{f.finding_mr}</p>}
      </div>
    );
  };

  const renderRecommendationText = (r) => {
    if (typeof r === 'string') return r;
    if (viewMode === 'mr') return r.mr || r.en;
    if (viewMode === 'en') return r.en || r.mr;
    return (
      <div className="space-y-1">
        <p className="text-sm text-slate-800">{r.en}</p>
        {r.mr && <p className="text-sm text-indigo-800">{r.mr}</p>}
      </div>
    );
  };

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{t.reportTitle}</h1>
          <p className="text-slate-500 mt-1">{report.id}</p>
        </div>
        <NavLink to="/reports" className="btn-secondary flex items-center gap-2 self-start md:self-auto">
          <ArrowLeft className="w-4 h-4 text-slate-500" strokeWidth={1.75} />
          <span>{t.backToReports}</span>
        </NavLink>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="mb-6">
          <div className="flex flex-wrap gap-3 mb-4">
            <button
              type="button"
              onClick={() => setViewMode('en')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                viewMode === 'en'
                  ? 'bg-indigo-700 text-white shadow-sm shadow-indigo-200/50'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {t.englishTab}
            </button>
            <button
              type="button"
              onClick={() => setViewMode('mr')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                viewMode === 'mr'
                  ? 'bg-indigo-700 text-white shadow-sm shadow-indigo-200/50'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {t.marathiTab}
            </button>
            <button
              type="button"
              onClick={() => setViewMode('both')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                viewMode === 'both'
                  ? 'bg-indigo-700 text-white shadow-sm shadow-indigo-200/50'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {t.bothTab}
            </button>
          </div>
          <div className="flex flex-wrap gap-3 mb-3">
            <span className="badge border-slate-200 bg-slate-50 text-slate-700">
              {t.type}: {t.typeLabels[report.type] || report.type}
            </span>
            <span className="badge border-slate-200 bg-slate-50 text-slate-700">
              {t.status}: {t.statusLabels[report.status] || report.status}
            </span>
            <span className="badge border-indigo-100 bg-indigo-50 text-indigo-700">
              {t.generatedByAi}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            {t.relatedWork}: {report.work} | {t.generated}: {report.generated}
          </p>
        </div>

        {viewMode === 'both' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
              <p className="label">{t.englishSummaryLabel}</p>
              <p className="text-base text-slate-800 leading-relaxed">{report.summary_en}</p>
            </div>
            <div className="bg-indigo-50/50 p-6 rounded-xl border border-indigo-100">
              <p className="label text-indigo-700">{t.marathiSummaryLabel}</p>
              <p className="text-base text-slate-900 leading-relaxed">{report.summary_mr}</p>
            </div>
          </div>
        ) : (
          <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
            <p className="text-lg text-slate-800 leading-relaxed">
              {viewMode === 'mr' ? report.summary_mr : report.summary_en}
            </p>
          </div>
        )}

        <div className="mt-8">
          <h3 className="text-lg font-bold text-slate-900 mb-4">{t.findings}</h3>
          <ul className="space-y-3">
            {report.findings.map((f, i) => (
              <li key={i} className="flex items-start gap-3 p-4 bg-white rounded-xl border border-slate-200">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" strokeWidth={1.75} />
                <div className="flex-1 space-y-1.5">
                  {renderFindingText(f)}
                  <span
                    className={`inline-block px-2 py-0.5 rounded text-xs font-bold ${
                      f.severity === 'HIGH'
                        ? 'bg-red-100 text-red-700'
                        : f.severity === 'MEDIUM'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {t.severityLabels[f.severity] || f.severity}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8">
          <h3 className="text-lg font-bold text-slate-900 mb-4">{t.recommendations}</h3>
          <ol className="space-y-3">
            {report.recommendations.map((r, i) => (
              <li key={i} className="flex items-start gap-3 p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
                <span className="text-indigo-600 shrink-0 mt-0.5 font-bold">{i + 1}.</span>
                <div className="flex-1">{renderRecommendationText(r)}</div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
