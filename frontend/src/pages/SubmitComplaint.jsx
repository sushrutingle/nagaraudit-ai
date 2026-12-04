import React from 'react';
import { NavLink } from 'react-router-dom';

const CATEGORIES = [
  { value: 'POTHOLE', label: 'Pothole / Road Damage' },
  { value: 'DRAINAGE', label: 'Blocked Drain / Flooding' },
  { value: 'STREETLIGHT', label: 'Broken Streetlight' },
  { value: 'FOOTPATH', label: 'Damaged Footpath' },
  { value: 'GARBAGE', label: 'Missed Garbage Collection' },
  { value: 'DUMPING', label: 'Illegal Dumping' },
];

const PRIORITIES = [
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
  { value: 'CRITICAL', label: 'Critical' },
];

export default function SubmitComplaint() {
  const [form, setForm] = React.useState({
    category: '',
    description: '',
    location: '',
    ward: '',
    priority: 'MEDIUM',
    photos: [],
  });
  const [step, setStep] = React.useState(1);
  const [submitting, setSubmitting] = React.useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 1500));
    setSubmitting(false);
    setStep(3);
  };

  if (step === 1) {
    return (
      <div className="p-6 md:p-8 max-w-2xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Report New Issue</h1>
            <p className="text-slate-500 mt-1">Help us improve Pune's infrastructure</p>
          </div>
          <NavLink to="/complaints" className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2">
            <span className="text-sm">&#8592;</span>
            <span>Back to Complaints</span>
          </NavLink>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="space-y-6">
            <div>
              <p className="label">Issue Category</p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.value}
                    onClick={() => setForm({ ...form, category: cat.value })}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-all ${
                      form.category === cat.value
                        ? 'bg-indigo-50 border-indigo-200 text-indigo-700 ring-2 ring-indigo-500'
                        : 'border-slate-200 text-slate-600 hover:border-indigo-300 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-sm font-medium">{cat.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="label">Description</p>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={4}
                placeholder="e.g., Large pothole near Deccan Gymkhana on Karve Road causing vehicle damage..."
                className="input"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="label">Location</p>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="Road / Landmark"
                  className="input"
                />
              </div>
              <div>
                <p className="label">Ward / Area</p>
                <input
                  type="text"
                  value={form.ward}
                  onChange={(e) => setForm({ ...form, ward: e.target.value })}
                  placeholder="Ward / Area"
                  className="input"
                />
              </div>
            </div>

            <div>
              <p className="label">Priority</p>
              <div className="flex gap-3">
                {PRIORITIES.map((p) => (
                  <button
                    key={p.value}
                    onClick={() => setForm({ ...form, priority: p.value })}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      form.priority === p.value
                        ? 'bg-white border-indigo-200 text-indigo-700 ring-2 ring-indigo-500 shadow-sm shadow-indigo-200/50'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="label">Photos (optional)</p>
              <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center hover:border-indigo-300 hover:bg-slate-50 transition-colors cursor-pointer">
                <span className="text-sm font-medium text-slate-500">Click to upload photos</p>
                <input type="file" accept="image/*" multiple className="hidden" />
              </div>
            </div>

            <div className="pt-6 flex justify-end">
              <button
                onClick={(e) => { e.preventDefault(); if (form.category && form.description && form.location) setStep(2); }}
                disabled={!form.category || !form.description || !form.location}
                className="px-6 py-3 bg-indigo-700 text-white rounded-xl font-medium shadow-sm shadow-indigo-200/50 hover:bg-indigo-800 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
              >
                Next: Review
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="p-6 md:p-8 max-w-lg mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Review & Submit</h1>
            <p className="text-slate-500 mt-1">Please verify your complaint details</p>
          </div>
          <button onClick={() => setStep(1)} className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2">
            <span className="text-sm">&#8592;</span>
            <span>Back</span>
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <p className="label">Category</p>
              <p className="text-sm text-slate-800">{CATEGORIES.find(c => c.value === form.category)?.label}</p>
              <p className="label mt-4">Description</p>
              <p className="text-sm text-slate-800">{form.description}</p>
              <p className="label mt-4">Location</p>
              <p className="text-sm text-slate-800">{form.location}, {form.ward}</p>
            </div>
            <div className="space-y-3">
              <p className="label">Priority</p>
              <span className={`badge border-slate-100 bg-slate-50 text-slate-700`}>{form.priority}</span>
              <p className="label mt-4">Estimated SLA</p>
              <p className="text-sm text-slate-800">{form.priority === 'CRITICAL' ? '24 hours' : form.priority === 'HIGH' ? '3 days' : form.priority === 'MEDIUM' ? '7 days' : '15 days'}</p>
            </div>
          </div>
        </div>

        <div className="pt-6 flex justify-end gap-3">
          <button onClick={() => setStep(1)} className="px-6 py-3 bg-white border border-slate-200 rounded-xl font-medium text-slate-700 hover:bg-slate-50">Edit</button>
          <button onClick={handleSubmit} disabled={submitting} className="px-6 py-3 bg-indigo-700 text-white rounded-xl font-medium shadow-sm shadow-indigo-200/50 hover:bg-indigo-800 disabled:opacity-60 transition-all">
            {submitting ? 'Submitting...' : 'Submit Complaint'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-lg mx-auto space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm text-center">
        <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">
          <span className="text-sm">&#10003;</span>
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Complaint Submitted</h2>
        <p className="text-slate-500 mb-6">Your issue has been reported to the Road Department.</p>
        <div className="bg-slate-50 rounded-xl p-4 mb-6 border border-slate-100">
          <p className="label">Complaint ID</p>
          <p className="text-sm font-mono text-slate-900">PMC-GR-2024-{Math.floor(Math.random() * 9999).toString().padStart(4, '0')}</p>
        </div>
        <p className="text-sm text-slate-600 mb-6">You'll receive updates as your complaint is assigned and resolved.</p>
        <div className="flex gap-3 justify-center">
          <button className="px-6 py-3 bg-white border border-slate-200 rounded-xl font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2">
            <span className="text-sm">&#128204;</span>
            <span>Track Complaints</span>
          </button>
          <NavLink to="/" className="px-6 py-3 bg-indigo-700 text-white rounded-xl font-medium shadow-sm shadow-indigo-200/50 hover:bg-indigo-800 transition-all flex items-center gap-2">
            <span className="text-sm">&#127968;</span>
            <span>Back to Dashboard</span>
          </NavLink>
        </div>
      </div>
    </div>
  );
}