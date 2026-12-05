import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { ArrowRight, FileCheck2 } from 'lucide-react';
import { useStore } from '../store/useStore';
import { getTranslations } from '../utils/i18n';

const REPORT_TYPES = [
  'Repair Verification',
  'Conflict Analysis',
  'Contractor Performance',
  'Recurring Failures',
  'SLA Compliance',
  'Warranty Expiry',
];

export default function Reports() {
  const navigate = useNavigate();
  const reports = useStore((state) => state.reports);
  const addReport = useStore((state) => state.addReport);
  const language = useStore((state) => state.language);
  const setLanguage = useStore((state) => state.setLanguage);
  const t = getTranslations(language).reports;

  const [generating, setGenerating] = React.useState(false);

  const handleGenerateReport = async () => {
    if (generating) return;
    setGenerating(true);
    await new Promise((r) => setTimeout(r, 400));

    const reportId = `RPT-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    addReport({
      id: reportId,
      type: 'Repair Verification',
      work: 'PMC-RW-2026-001',
      status: 'PENDING',
      lang: 'EN/MR',
      generated: today,
      summary_en: 'AI-generated bilingual audit summary: Road resurfacing and pothole repair verification completed. Patch compaction meets PMC standards with minor edge sealing follow-up recommended.',
      summary_mr: 'AI-निर्मित द्विभाषिक लेखापरीक्षण सारांश: रस्ता डांबरीकरण आणि खड्डे दुरुस्ती पडताळणी पूर्ण झाली आहे. पॅचचे काम महापालिका मानकांनुसार असून कडा सील करण्याची किरकोळ तपासणी सुचवली आहे.',
      findings: [
        { finding_en: 'Before and after site coordinates verified', finding_mr: 'आधी आणि नंतरच्या ठिकाणांचे जीपीएस निर्देशांक पडताळले', severity: 'LOW' },
        { finding_en: 'Surface compaction satisfactory; minor edge sealing needed', finding_mr: 'पृष्ठभाग दाबकाम समाधानकारक; कडा सील करणे आवश्यक', severity: 'MEDIUM' },
      ],
      recommendations: [
        { en: 'Approve provisional payment and schedule 15-day edge check', mr: 'तात्पुरते देयक मंजूर करावे व १५ दिवसांनी कडा तपासणी करावी' },
      ],
    });

    setGenerating(false);
    navigate(`/reports/${reportId}`);
  };

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">{t.title}</h1>
          <p className="text-sm text-slate-500 mt-1">{t.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={handleGenerateReport}
          disabled={generating}
          className="btn-primary flex items-center gap-2 self-start md:self-auto"
        >
          <FileCheck2 className="w-4 h-4" strokeWidth={1.75} />
          <span>{generating ? t.generating : t.generateReport}</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="table-header">{t.reportId}</th>
                <th className="table-header">{t.type}</th>
                <th className="table-header">{t.relatedWork}</th>
                <th className="table-header">{t.status}</th>
                <th className="table-header">{t.languages}</th>
                <th className="table-header">{t.generated}</th>
                <th className="table-header text-right">{t.action}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reports.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="table-cell text-sm font-mono text-slate-900">{r.id}</td>
                  <td className="table-cell text-sm text-slate-800">{t.typeLabels[r.type] || r.type}</td>
                  <td className="table-cell text-sm text-slate-700">{r.work}</td>
                  <td className="table-cell">
                    <span
                      className={`badge ${
                        r.status === 'APPROVED'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : 'border-amber-200 bg-amber-50 text-amber-700'
                      }`}
                    >
                      {t.statusLabels[r.status] || r.status}
                    </span>
                  </td>
                  <td className="table-cell text-sm text-slate-700">{r.lang}</td>
                  <td className="table-cell text-sm text-slate-700">{r.generated}</td>
                  <td className="table-cell text-right">
                    <NavLink to={`/reports/${r.id}`} className="text-indigo-600 font-medium text-sm hover:underline inline-flex items-center gap-1 justify-end">
                      <span>{t.view}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </NavLink>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">{t.reportTypesTitle}</h2>
          <ul className="space-y-3">
            {REPORT_TYPES.map((typeName) => (
              <li key={typeName} className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
                <span className="text-sm text-slate-700">{t.typeLabels[typeName] || typeName}</span>
                <span className="text-xs font-bold text-indigo-700">{t.aiGenerated}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-2">{t.bilingualTitle}</h2>
          <p className="text-xs text-slate-500 mb-4">{t.bilingualHint}</p>
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`w-full flex items-center justify-between gap-3 p-4 rounded-xl border text-left transition-all ${
                language === 'en'
                  ? 'bg-indigo-50 border-indigo-300 ring-2 ring-indigo-500/30'
                  : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-800">EN</span>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">English</h4>
                  <p className="text-xs text-slate-500">{t.englishDesc}</p>
                </div>
              </div>
              {language === 'en' && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-700 text-white">
                  {t.activeBadge}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setLanguage('mr')}
              className={`w-full flex items-center justify-between gap-3 p-4 rounded-xl border text-left transition-all ${
                language === 'mr'
                  ? 'bg-indigo-50 border-indigo-300 ring-2 ring-indigo-500/30'
                  : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-800">MR</span>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">मराठी (Marathi)</h4>
                  <p className="text-xs text-slate-500">{t.marathiDesc}</p>
                </div>
              </div>
              {language === 'mr' && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-700 text-white">
                  {t.activeBadge}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
