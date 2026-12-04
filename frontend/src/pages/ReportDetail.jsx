import React from 'react';
import { useParams, NavLink } from 'react-router-dom';

const MOCK_REPORT = {
  id: 'RPT-2024-001',
  type: 'Repair Verification',
  work: 'PMC-RW-2024-045',
  status: 'PENDING',
  summary_en: 'The road repair work on Karve Road near Deccan Gymkhana has been inspected using AI-powered image analysis. The before and after photographs show that while the pothole has been filled, there are visible patch inconsistencies and the road markings have not been restored. The repair quality is rated 3 out of 5 with 78% confidence.',
  summary_mr: 'कर्वे रस्त्यावर डेकन जिमखाणा जवळील रस्ता दुरुस्ती कामाची AI-चालित प्रतिमा विश्लेषणाद्वारे तपासणी करण्यात आली आहे.',
  findings: [
    { finding: 'Patch edges not properly sealed', severity: 'MEDIUM' },
    { finding: 'Road markings not restored', severity: 'LOW' },
    { finding: 'Surface unevenness visible', severity: 'MEDIUM' },
  ],
  recommendations: [
    'Contractor should re-do patch sealing',
    'Restore road markings within 7 days',
    'Schedule follow-up inspection in 30 days',
  ],
};

export default function ReportDetail() {
  const { id } = useParams();
  const [lang, setLang] = React.useState('en');

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Audit Report</h1>
          <p className="text-slate-500 mt-1">{MOCK_REPORT.id}</p>
        </div>
        <NavLink to="/reports" className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2">
          <span className="text-sm">&#8592;</span>
          <span>Back to Reports</span>
        </NavLink>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="mb-6">
          <div className="flex gap-3 mb-4">
            <button
              onClick={() => setLang('en')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${lang === 'en' ? 'bg-indigo-700 text-white shadow-sm shadow-indigo-200/50' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'}`}
            >
              English
            </button>
            <button
              onClick={() => setLang('mr')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${lang === 'mr' ? 'bg-indigo-700 text-white shadow-sm shadow-indigo-200/50' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'}`}
            >
              मराठी
            </button>
          </div>
          <div className="flex flex-wrap gap-4 mb-4">
            <span className="badge border-slate-100 bg-slate-50 text-slate-700">Type: {MOCK_REPORT.type}</span>
            <span className="badge border-slate-100 bg-slate-50 text-slate-700">Status: {MOCK_REPORT.status}</span>
            <span className="badge border-slate-100 bg-slate-50 text-slate-700">Generated: AI</span>
          </div>
          <p className="text-xs text-slate-500">Related Work: {MOCK_REPORT.work} | Generated: Jul 22, 2024</p>
        </div>

        <div className="prose prose-sm max-w-none bg-slate-50 p-6 rounded-xl border border-slate-200">
          <p className="text-lg text-slate-800 leading-relaxed">
            {lang === 'en' ? MOCK_REPORT.summary_en : MOCK_REPORT.summary_mr}
          </p>
        </div>

        <div className="mt-8">
          <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <span className="text-sm font-semibold text-slate-900">Findings</h3>
            <ul className="space-y-3">
              {MOCK_REPORT.findings.map((f, i) => (
                <li key={i} className="flex items-start gap-3 p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
                  <span className="text-amber-600 shrink-0 mt-0.5">&#9888;</span>
                  <div>
                    <p className="text-sm font-medium text-slate-800">{f.finding}</p>
                    <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                      f.severity === 'HIGH' ? 'bg-red-100 text-red-700' :
                      f.severity === 'MEDIUM' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                    }`}>{f.severity}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8">
            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <span className="text-sm font-semibold text-slate-900">Recommendations</h3>
              <ol className="space-y-3">
                {MOCK_REPORT.recommendations.map((r, i) => (
                  <li key={i} className="flex items-start gap-3 p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
                    <span className="text-indigo-600 shrink-0 mt-0.5 font-bold">{i + 1}.</span>
                    <span className="text-sm text-slate-700">{r}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}